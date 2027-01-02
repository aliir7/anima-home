// npm exec -c 'node --import tsx --test tests/contact-link.test.mjs'
// Uses only an ephemeral PostgreSQL instance. Never import the application pool.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber } from "better-auth/plugins";
import * as schema from "../db/schema/index.ts";
import {
  customerOverview,
  customerAccess,
  revokeDevice,
  saveCustomerName,
} from "../lib/services/customer-account.ts";
import { linkContact } from "../lib/services/contact-link.ts";
import { tempEmail, contactEmail } from "../lib/auth/contact.ts";
import { guardContact } from "../lib/auth/contact-guard.ts";

test("customer login methods", async (t) => {
  const pg = new PGlite();
  t.after(() => pg.close());
  const ddl = execFileSync(
    process.execPath,
    [
      "node_modules/drizzle-kit/bin.cjs",
      "export",
      "--dialect=postgresql",
      "--schema=./db/schema/index.ts",
    ],
    { encoding: "utf8" },
  );
  await pg.exec(ddl);
  const db = drizzle(pg, { schema });
  const secret = randomBytes(32).toString("hex");
  const inbox = [];
  const mailbox = [];
  const auth = betterAuth({
    baseURL: "http://localhost:3000",
    secret,
    advanced: { database: { generateId: () => crypto.randomUUID() } },
    hooks: { before: guardContact },
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        ...schema,
        user: schema.users,
        account: schema.accounts,
        session: schema.sessions,
        verification: schema.verifications,
      },
    }),
    user: {
      modelName: "users",
      changeEmail: {
        enabled: true,
        sendChangeEmailConfirmation: async (msg) => {
          mailbox.push(msg);
        },
      },
    },
    emailVerification: {
      sendVerificationEmail: async (msg) => {
        mailbox.push(msg);
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async (msg) => {
        mailbox.push(msg);
      },
    },
    plugins: [
      phoneNumber({
        sendOTP: async (msg) => {
          inbox.push(msg);
        },
        signUpOnVerification: { getTempEmail: tempEmail },
      }),
    ],
  });
  const login = async (phoneNumber) => {
    await auth.api.sendPhoneNumberOTP({ body: { phoneNumber } });
    return auth.api.verifyPhoneNumber({
      body: { phoneNumber, code: inbox.pop().code },
    });
  };
  const actorFor = async ({ user, token }) => {
    const [session] = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.token, token));
    return { userId: user.id, sessionId: session.id };
  };
  const first = await login("09000000001");
  const actor = await actorFor(first);
  const second = await login("09000000002");
  const other = await actorFor(second);
  const attempt = (who, request) =>
    linkContact(db, who, request, secret, async (msg) => {
      inbox.push(msg);
    });
  const email = { kind: "email", target: "qa@example.test" };
  const password = randomBytes(16).toString("hex");
  const phone = { kind: "phone", target: "09000000003" };
  const snapshot = async (userId) => [
    await db.select().from(schema.carts).where(eq(schema.carts.userId, userId)),
    await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.userId, userId)),
  ];
  const seed = async (userId) => {
    const row = { userId, itemsPrice: 1, taxPrice: 0, totalPrice: 1 };
    await db
      .insert(schema.carts)
      .values({ ...row, items: [{ id: "fixture" }] });
    await db
      .insert(schema.orders)
      .values({ ...row, shippingAddress: { city: "fixture" } });
    return snapshot(userId);
  };
  const complete = async (who, to, owner, extra = {}) => {
    assert.equal(await attempt(who, { ...to, step: "start" }), "owner");
    const message = inbox.pop();
    assert.equal(message.address, owner);
    assert.equal(
      await attempt(who, { ...to, step: "owner", code: message.code }),
      "destination",
    );
    const dest = inbox.pop();
    assert.equal(dest.address, to.target);
    const request = { ...to, step: "destination", code: dest.code, ...extra };
    const results = await Promise.all([
      attempt(who, request),
      attempt(who, request),
    ]);
    assert.equal(results.filter((x) => x === "done").length, 1);
  };

  await t.test(
    "reserved aliases and direct phone replacement are rejected",
    async () => {
      assert.equal(contactEmail(first.user.email), null);
      assert.equal(contactEmail("X@PHONE.ANIMA-HOME.IR"), null);
      assert.equal(
        await attempt(actor, {
          ...email,
          step: "start",
          target: first.user.email,
        }),
        "invalid",
      );
      await assert.rejects(
        auth.api.signUpEmail({
          body: { name: "test", email: first.user.email, password },
        }),
        { status: "BAD_REQUEST" },
      );
      await assert.rejects(
        auth.api.verifyPhoneNumber({
          body: {
            phoneNumber: phone.target,
            code: "123456",
            updatePhoneNumber: true,
          },
        }),
        { status: "BAD_REQUEST" },
      );
    },
  );
  await t.test(
    "phone first, email and password login keep identity and history",
    async () => {
      const before = await seed(actor.userId);
      await complete(actor, email, first.user.phoneNumber, { password });
      const viaEmail = await auth.api.signInEmail({
        body: { email: email.target, password },
      });
      assert.equal(viaEmail.user.id, actor.userId);
      assert.equal((await login(first.user.phoneNumber)).user.id, actor.userId);
      assert.deepEqual(await snapshot(actor.userId), before);
    },
  );
  await t.test(
    "email first, OTP login keeps identity and history",
    async () => {
      const address = "other@example.test";
      const signup = await auth.api.signUpEmail({
        body: { email: address, password, name: "fixture" },
      });
      await db
        .update(schema.users)
        .set({ emailVerified: true })
        .where(eq(schema.users.id, signup.user.id));
      const signed = await auth.api.signInEmail({
        body: { email: address, password },
      });
      const who = await actorFor(signed);
      const before = await seed(who.userId);
      await complete(who, phone, address);
      assert.equal((await login(phone.target)).user.id, who.userId);
      assert.deepEqual(await snapshot(who.userId), before);
      assert.equal((await db.select().from(schema.users)).length, 3);
    },
  );
  await t.test(
    "duplicate email, different session, owner and target",
    async () => {
      await attempt(other, { ...email, step: "start" });
      const request = { ...email, step: "owner", code: inbox.pop().code };
      const another = await actorFor(await login(second.user.phoneNumber));
      assert.equal(await attempt(another, request), "invalid");
      assert.equal(
        await attempt({ ...actor, userId: other.userId }, request),
        "invalid",
      );
      assert.equal(
        await attempt(other, { ...request, target: "new@example.test" }),
        "invalid",
      );
      assert.equal(await attempt(other, request), "unavailable");
      assert.equal(inbox.length, 0);
    },
  );
  await t.test(
    "expired challenges, failed attempts and issuance limit",
    async () => {
      await attempt(other, { ...phone, step: "start" });
      const expired = inbox.pop().code;
      await db
        .update(schema.verifications)
        .set({ expiresAt: new Date(0) })
        .where(eq(schema.verifications.id, "contact:" + other.userId));
      assert.equal(
        await attempt(other, { ...phone, step: "owner", code: expired }),
        "invalid",
      );
      await attempt(other, { ...phone, step: "start" });
      const code = inbox.pop().code;
      for (let i = 0; i < 5; i++)
        assert.equal(
          await attempt(other, {
            ...phone,
            step: "owner",
            code: code === "000000" ? "111111" : "000000",
          }),
          "invalid",
        );
      assert.equal(
        await attempt(other, { ...phone, step: "owner", code }),
        "invalid",
      );
      assert.equal(
        await attempt(other, { ...phone, step: "start" }),
        "limited",
      );
    },
  );
  await t.test(
    "verified phone replacement proves old number and frees alias",
    async () => {
      const old = "09000000004";
      const who = await actorFor(await login(old));
      await complete(who, { kind: "phone", target: "09000000005" }, old);
      const changed = await login("09000000005");
      assert.equal(changed.user.id, who.userId);
      assert.equal(changed.user.email, tempEmail("09000000005"));
      assert.notEqual((await login(old)).user.id, who.userId);
    },
  );

  await t.test(
    "changing a verified email still needs both confirmation links",
    async () => {
      const signed = await auth.api.signInEmail({
        body: { email: email.target, password },
        returnHeaders: true,
      });
      const headers = new Headers({
        cookie: signed.headers.get("set-cookie").split(";")[0],
      });
      const newEmail = "replacement@example.test";
      await assert.rejects(
        auth.api.changeEmail({
          body: { newEmail: tempEmail("09000000000") },
          headers,
        }),
        { status: "FORBIDDEN" },
      );
      await auth.api.changeEmail({ body: { newEmail }, headers });
      const current = mailbox.pop();
      assert.equal(current.user.email, email.target);
      await auth.api.verifyEmail({ query: { token: current.token }, headers });
      const next = mailbox.pop();
      assert.equal(next.user.email, newEmail);
      const [unchanged] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.id, actor.userId));
      assert.equal(unchanged.email, email.target);
      await auth.api.verifyEmail({ query: { token: next.token }, headers });
      assert.equal(
        (await auth.api.signInEmail({ body: { email: newEmail, password } }))
          .user.id,
        actor.userId,
      );
    },
  );
  await t.test(
    "email without initial password supports later password setup",
    async () => {
      const old = "09000000006";
      const who = await actorFor(await login(old));
      const address = "later@example.test";
      await complete(who, { kind: "email", target: address }, old);
      await auth.api.requestPasswordReset({ body: { email: address } });
      const reset = mailbox.pop();
      await auth.api.resetPassword({
        body: { token: reset.token, newPassword: password },
      });
      assert.equal(
        (await auth.api.signInEmail({ body: { email: address, password } }))
          .user.id,
        who.userId,
      );
    },
  );
  await t.test(
    "a number claimed after delivery cannot move between users",
    async () => {
      const old = "09000000007";
      const who = await actorFor(await login(old));
      const target = "09000000008";
      const to = { kind: "phone", target };
      await attempt(who, { ...to, step: "start" });
      await attempt(who, { ...to, step: "owner", code: inbox.pop().code });
      const code = inbox.pop().code;
      const claimant = await login(target);
      assert.equal(
        await attempt(who, { ...to, step: "destination", code }),
        "unavailable",
      );
      assert.equal((await login(target)).user.id, claimant.user.id);
      assert.equal((await login(old)).user.id, who.userId);
    },
  );

  await t.test(
    "profile accepts compound names and counts only owner orders",
    async () => {
      assert.equal(await saveCustomerName(db, actor.userId, "علی"), false);
      assert.equal(
        await saveCustomerName(db, actor.userId, "علی <test>"),
        false,
      );
      assert.equal(
        await saveCustomerName(db, actor.userId, "  علی   رضایی‌نیا  "),
        true,
      );
      const [profile] = await db
        .select({ name: schema.users.name })
        .from(schema.users)
        .where(eq(schema.users.id, actor.userId));
      assert.equal(profile.name, "علی رضایی‌نیا");
      await db
        .update(schema.orders)
        .set({ isPaid: true })
        .where(eq(schema.orders.userId, actor.userId));
      assert.deepEqual(await customerOverview(db, actor.userId), {
        total: 1,
        pending: 1,
        delivered: 0,
      });
      assert.deepEqual(await customerOverview(db, other.userId), {
        total: 0,
        pending: 0,
        delivered: 0,
      });
      await db
        .update(schema.orders)
        .set({ isDelivered: true })
        .where(eq(schema.orders.userId, actor.userId));
      assert.deepEqual(await customerOverview(db, actor.userId), {
        total: 1,
        pending: 0,
        delivered: 1,
      });
    },
  );
  await t.test(
    "sessions omit tokens and cannot revoke self or another owner's session",
    async () => {
      const session = await actorFor(await login(first.user.phoneNumber));
      const access = await customerAccess(db, actor.userId);
      assert.equal(access.hasPassword, true);
      assert.equal((await customerAccess(db, other.userId)).hasPassword, false);
      assert.ok(
        access.devices.every(
          (item) => !("token" in item) && item.id !== other.sessionId,
        ),
      );
      assert.equal(
        await revokeDevice(db, actor.userId, actor.sessionId, other.sessionId),
        false,
      );
      assert.equal(
        await revokeDevice(db, actor.userId, actor.sessionId, actor.sessionId),
        false,
      );
      assert.equal(
        await revokeDevice(
          db,
          actor.userId,
          actor.sessionId,
          session.sessionId,
        ),
        true,
      );
      assert.equal(
        await attempt(session, { ...phone, step: "start" }),
        "invalid",
      );
    },
  );
  await t.test(
    "password rotation rejects wrong password and invalidates previous sessions",
    async () => {
      const address = "replacement@example.test";
      const signed = await auth.api.signInEmail({
        body: { email: address, password },
        returnHeaders: true,
      });
      const headers = new Headers({
        cookie: signed.headers.get("set-cookie").split(";")[0],
      });
      const newPassword = randomBytes(16).toString("hex");
      const change = (currentPassword) =>
        auth.api.changePassword({
          headers,
          body: { newPassword, currentPassword, revokeOtherSessions: true },
        });
      await assert.rejects(change("wrong-password"));
      await change(password);
      assert.equal(await auth.api.getSession({ headers }), null);
      const access = await customerAccess(db, actor.userId);
      assert.equal(access.devices.length, 1);
      assert.ok(
        (await customerAccess(db, other.userId)).devices.some(
          (d) => d.id === other.sessionId,
        ),
      );
      assert.equal(
        (
          await auth.api.signInEmail({
            body: { email: address, password: newPassword },
          })
        ).user.id,
        actor.userId,
      );
    },
  );
});
