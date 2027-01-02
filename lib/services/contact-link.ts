import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import type { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";
import { contactEmail, tempEmail } from "../auth/contact";
import { mobileSchema } from "../validations/smsValidations";

const request = z
  .object({
    kind: z.enum(["email", "phone"]),
    target: z.string().trim().max(254).toLowerCase(),
    step: z.enum(["start", "owner", "destination"]),
    code: z
      .string()
      .regex(/^\d{6}$/)
      .optional(),
    password: z.string().min(8).max(50).optional(),
  })
  .strict();

type Actor = { userId: string; sessionId: string };
type Delivery = { address: string; code: string; owner: boolean };
export type LinkResult =
  | "owner"
  | "destination"
  | "done"
  | "invalid"
  | "limited"
  | "unavailable"
  | "failed";

export async function linkContact(
  database: typeof db,
  actor: Actor,
  input: unknown,
  secret: string,
  deliver: (message: Delivery) => Promise<void>,
): Promise<LinkResult> {
  const parsed = request.safeParse(input);
  if (!parsed.success || !secret) return "invalid";
  const { kind, target, step, code, password } = parsed.data;
  const phone = kind === "phone";
  if (
    phone
      ? !mobileSchema.shape.mobile.safeParse(target).success
      : !contactEmail(target) || !z.email().safeParse(target).success
  )
    return "invalid";
  if (
    (step !== "start" && !code) ||
    (password && (phone || step !== "destination"))
  )
    return "invalid";

  const id = "contact:" + actor.userId;
  const digest = (parts: unknown[]) =>
    createHmac("sha256", secret).update(JSON.stringify(parts)).digest("hex");

  // Serialize replacements and failed attempts across all sessions and workers.
  const result = await database.transaction(
    async (tx): Promise<LinkResult | Delivery> => {
      const [user] = await tx
        .select({
          email: users.email,
          emailVerified: users.emailVerified,
          mobile: users.phoneNumber,
          verified: users.phoneNumberVerified,
        })
        .from(users)
        .where(eq(users.id, actor.userId))
        .for("update");
      const [session] = await tx
        .select({ id: sessions.id })
        .from(sessions)
        .where(
          and(
            eq(sessions.id, actor.sessionId),
            eq(sessions.userId, actor.userId),
            gt(sessions.expiresAt, new Date()),
          ),
        )
        .for("share");
      if (!user || !session) return "invalid";

      const email = contactEmail(user.email);
      const currentPhone = user.verified ? user.mobile : null;
      // Existing real emails use Better Auth's two-link confirmation.
      if (!phone && email) return "unavailable";
      const owner = currentPhone || (user.emailVerified && email);
      if (!owner || (phone && target === user.mobile)) return "unavailable";

      const binding = digest([
        actor.userId,
        actor.sessionId,
        kind,
        target,
        user.email,
        user.emailVerified,
        user.mobile,
        user.verified,
      ]);
      const now = Date.now();
      if (step === "start") {
        // Fixed ten-minute window, independent of replacement or consumption.
        const limit = id + ":limit";
        const [bucket] = await tx
          .select()
          .from(verifications)
          .where(eq(verifications.id, limit));
        const fresh = !bucket || bucket.expiresAt.getTime() <= now;
        const count = fresh ? 0 : Number(bucket.value);
        if (count >= 3) return "limited";
        const data = {
          value: String(count + 1),
          expiresAt: fresh ? new Date(now + 600000) : bucket.expiresAt,
        };
        await tx
          .insert(verifications)
          .values({ id: limit, identifier: limit, ...data })
          .onConflictDoUpdate({ target: verifications.id, set: data });
      } else {
        const [row] = await tx
          .select()
          .from(verifications)
          .where(eq(verifications.id, id));
        if (!row || row.expiresAt.getTime() <= now) return "invalid";
        const proof = JSON.parse(row.value);
        if (
          proof.binding !== binding ||
          proof.step !== step ||
          proof.tries >= 5
        )
          return "invalid";
        const actual = digest([binding, step, proof.nonce, code]);
        if (!timingSafeEqual(Buffer.from(actual), Buffer.from(proof.hash))) {
          proof.tries++;
          await tx
            .update(verifications)
            .set({ value: JSON.stringify(proof) })
            .where(eq(verifications.id, id));
          return "invalid";
        }
        await tx.delete(verifications).where(eq(verifications.id, id));
      }

      if (step !== "start") {
        const [taken] = await tx
          .select({ id: users.id })
          .from(users)
          .where(
            phone
              ? eq(users.phoneNumber, target)
              : sql`lower(${users.email}) = ${target}`,
          )
          .limit(1);
        if (taken) return "unavailable";
      }

      if (step === "destination") {
        if (password) {
          const [existing] = await tx
            .select({ id: accounts.id })
            .from(accounts)
            .where(
              and(
                eq(accounts.userId, actor.userId),
                eq(accounts.providerId, "credential"),
              ),
            );
          if (existing) return "unavailable";
          await tx
            .insert(accounts)
            .values({
              id: randomUUID(),
              providerId: "credential",
              userId: actor.userId,
              accountId: actor.userId,
              password: await hashPassword(password),
            });
        }
        const updatedAt = new Date();
        await tx
          .update(users)
          .set(
            phone
              ? {
                  phoneNumber: target,
                  phoneNumberVerified: true,
                  phoneVerifiedAt: updatedAt,
                  updatedAt,
                  ...(!email
                    ? {
                        email: tempEmail(target),
                        emailVerified: false,
                        emailVerifiedAt: null,
                      }
                    : {}),
                }
              : {
                  email: target,
                  emailVerified: true,
                  emailVerifiedAt: updatedAt,
                  updatedAt,
                },
          )
          .where(eq(users.id, actor.userId));
        return "done";
      }

      const next = step === "start" ? "owner" : "destination";
      const otp = randomInt(1000000).toString().padStart(6, "0");
      const nonce = randomUUID();
      const value = JSON.stringify({
        binding,
        step: next,
        tries: 0,
        nonce,
        hash: digest([binding, next, nonce, otp]),
      });
      const expiresAt = new Date(now + 120000);
      await tx
        .insert(verifications)
        .values({ id, identifier: id, value, expiresAt })
        .onConflictDoUpdate({
          target: verifications.id,
          set: { value, expiresAt, updatedAt: new Date() },
        });
      return {
        address: next === "owner" ? owner : target,
        code: otp,
        owner: next === "owner",
      };
    },
  );

  if (typeof result === "string") return result;
  // Never perform network I/O under a database lock.
  await deliver(result);
  return result.owner ? "owner" : "destination";
}
