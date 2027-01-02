import * as support from "../lib/services/support.ts";
import { customerInvoice, reorder } from "../lib/services/customer-orders.ts";
// No application pool, transport, storage or payment provider is loaded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { transformSync } from "esbuild";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as orm from "drizzle-orm";
import * as schemaExports from "../db/schema/index.ts";
// tsx exposes re-exported Drizzle relations on the CommonJS namespace.
const schema = schemaExports.default ?? schemaExports;
import * as book from "../lib/services/address-book.ts";
import * as validation from "../lib/validations/orderValidations.ts";
import { PAYMENT_METHOD } from "../lib/constants/index.ts";

const { eq } = orm;
const {
  users,
  orders,
  orderItems,
  carts,
  products,
  productCategories,
  productVariants,
} = schema;

function checkout(db, userId) {
  const { code } = transformSync(
    readFileSync("lib/actions/order.actions.ts", "utf8"),
    { loader: "ts", format: "cjs" },
  );
  const deps = {
    "@/db": { db },
    "@/db/schema": schema,
    "drizzle-orm": orm,
    "../auth/authGuard": {
      getCurrentSession: async () => ({ user: { id: userId } }),
    },
    "../services/cart.service": {
      getMyCart: () =>
        db.query.carts.findFirst({ where: eq(carts.userId, userId) }),
    },
    "../services/address-book": book,
    "./user.actions": {
      getUserById: () =>
        db.query.users.findFirst({ where: eq(users.id, userId) }),
    },
    "../services/order.service": {},
    "../services/coupon.service": {},
    "../validations/orderValidations": validation,
    "../utils/formatError": { formatError: String },
    "next/cache": {},
    "./payment.actions": {},
    "./sms.actions": {},
    "../constants": { PAYMENT_METHOD },
    "../utils/generateRandomNumber": { generateRandomNumber: () => "fixture" },
  };
  const module = { exports: {} };
  new Function("require", "module", "exports", code)(
    (id) => {
      assert.ok(Object.hasOwn(deps, id), id);
      return deps[id];
    },
    module,
    module.exports,
  );
  return module.exports.createOrder;
}

test("customer commerce", async (t) => {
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
  // Rebuild only these empty fixture tables from the actual proposed SQL files.
  await pg.exec(
    "DROP TABLE ticket_messages, support_tickets, customer_notifications, customer_addresses",
  );
  for (const file of ["01-customer-addresses", "02-customer-support"]) {
    await pg.exec(readFileSync("docs/database/" + file + ".sql", "utf8"));
  }
  const db = drizzle(pg, { schema });
  const legacy = {
    city: "شهر نمونه",
    streetAddress: "خیابان آزمایشی، پلاک اول",
    fullName: "مشتری آزمایشی",
    postalCode: "0000000000",
    phone: "09000000000",
  };
  const second = { ...legacy, country: "ایران", city: "شهر دوم" };
  const [a, b] = await db
    .insert(users)
    .values([{ address: legacy }, { address: null }])
    .returning();
  const save = (address, key) =>
    book.changeAddress(db, a.id, { action: "save", address, key });
  const [old] = await book.addressBook(db, a.id);
  const key = await save(second);
  await t.test(
    "legacy default survives adding and choosing a second address",
    async () => {
      assert.ok(old.isDefault);
      assert.equal((await book.checkoutAddress(db, a.id)).key, old.key);
      assert.deepEqual(
        (await book.checkoutAddress(db, a.id, key)).address,
        second,
      );
      assert.equal(await save(second), undefined);
      assert.equal(await save({ ...legacy, postalCode: "123" }), undefined);
    },
  );
  await t.test("two users and concurrent writes stay isolated", async () => {
    assert.equal(await book.checkoutAddress(db, b.id, key), undefined);
    for (const action of ["default", "delete", "save"])
      assert.equal(
        await book.changeAddress(db, b.id, { action, key, address: legacy }),
        undefined,
      );
    assert.equal((await book.addressBook(db, b.id)).length, 0);
    const duplicate = await Promise.all([
      save({ ...legacy, city: "سوم" }),
      save({ ...legacy, city: "سوم" }),
    ]);
    assert.equal(duplicate.filter(Boolean).length, 1);
    await book.changeAddress(db, a.id, {
      action: "delete",
      key: duplicate.find(Boolean),
    });
  });
  const [category] = await db
    .insert(productCategories)
    .values({ name: "fixture", slug: "fixture" })
    .returning();
  const [product] = await db
    .insert(products)
    .values({
      categoryId: category.id,
      title: "fixture",
      brand: "fixture",
      slug: "fixture",
      seoSlug: "fixture",
    })
    .returning();
  const [variant] = await db
    .insert(productVariants)
    .values({
      productId: product.id,
      sku: "fixture",
      title: "example",
      specs: {},
      price: 100,
      stock: 6,
      images: ["fixture.png"],
    })
    .returning();
  const line = {
    productId: product.id,
    variantId: variant.id,
    name: "previous",
    slug: "fixture",
    image: "test.png",
    qty: 2,
    price: 100,
  };
  await db.insert(carts).values({
    userId: a.id,
    items: [line],
    itemsPrice: 200,
    totalPrice: 200,
    taxPrice: 0,
  });
  let order;
  await t.test(
    "actual createOrder rejects foreign key and snapshots only the selected address",
    async () => {
      const create = checkout(db, a.id);
      const foreign = await book.changeAddress(db, b.id, {
        action: "save",
        address: second,
      });
      assert.equal((await create(foreign)).success, false);
      assert.equal((await db.select().from(orders)).length, 0);
      const result = await create(key);
      assert.equal(result.success, true, result.message);
      [order] = await db.select().from(orders);
      assert.deepEqual(order.shippingAddress, second);
      assert.equal((await book.checkoutAddress(db, a.id)).key, old.key);
    },
  );
  await t.test(
    "switch, edit and delete invalidate stale checkout without changing a previous order",
    async () => {
      await book.changeAddress(db, a.id, { action: "default", key });
      assert.equal((await book.checkoutAddress(db, a.id)).key, key);
      const edited = await save({ ...second, city: "جای تازه" }, key);
      assert.equal(await book.checkoutAddress(db, a.id, key), undefined);
      await book.changeAddress(db, a.id, { action: "delete", key: edited });
      assert.deepEqual((await book.checkoutAddress(db, a.id)).address, {
        ...legacy,
        country: "ایران",
      });
      assert.deepEqual(
        (await db.query.users.findFirst({ where: eq(users.id, a.id) })).address,
        legacy,
      );
      assert.deepEqual(
        (await db.select().from(orders))[0].shippingAddress,
        second,
      );
    },
  );
  const cart = () =>
    db.query.carts.findFirst({ where: eq(carts.userId, a.id) });
  const repeat = (
    owner = a.id,
    validator = () => assert.fail("unexpected coupon"),
  ) => reorder(db, owner, order.id, validator);
  await t.test("invoice and reorder are restricted to the owner", async () => {
    assert.equal(await customerInvoice(db, b.id, order.id), undefined);
    assert.equal(await customerInvoice(db, a.id, "invalid"), undefined);
    assert.equal(await repeat(b.id), "unavailable");
    const invoice = await customerInvoice(db, a.id, order.id);
    assert.equal("paymentResult" in invoice, false);
    assert.equal(invoice.items.length, 1);
    assert.deepEqual(invoice.shippingAddress, second);
  });
  await t.test(
    "reorder uses current price and discount but leaves invoice, payment and inventory intact",
    async () => {
      await db
        .update(productVariants)
        .set({ price: 300, discountPercent: 20 })
        .where(eq(productVariants.id, variant.id));
      assert.equal(await repeat(), "done");
      const after = await cart();
      assert.equal(after.items[0].price, 240);
      assert.equal(after.totalPrice, 480);
      assert.equal(after.items[0].qty, 2);
      const invoice = await customerInvoice(db, a.id, order.id);
      assert.equal(invoice.totalPrice, 200);
      assert.equal(invoice.items[0].price, 100);
      assert.equal((await db.select().from(orders)).length, 1);
      assert.equal((await db.select().from(productVariants))[0].stock, 6);
    },
  );
  await t.test(
    "concurrent reorders count existing quantities and cannot exceed stock",
    async () => {
      await db
        .update(productVariants)
        .set({ stock: 4 })
        .where(eq(productVariants.id, variant.id));
      const results = await Promise.all([repeat(), repeat()]);
      assert.deepEqual(results.sort(), ["done", "stock"]);
      assert.equal((await cart()).items[0].qty, 4);
    },
  );
  await t.test(
    "inactive product, coupon failure and removed variant never partially update a cart",
    async () => {
      await db
        .update(products)
        .set({ isActive: false })
        .where(eq(products.id, product.id));
      assert.equal(await repeat(), "unavailable");
      await db
        .update(products)
        .set({ isActive: true })
        .where(eq(products.id, product.id));
      await db
        .update(productVariants)
        .set({ stock: 20 })
        .where(eq(productVariants.id, variant.id));
      await db
        .update(carts)
        .set({ couponCode: "TEST" })
        .where(eq(carts.userId, a.id));
      const before = await cart();
      assert.equal(
        await repeat(a.id, async () => ({ valid: false, message: "expired" })),
        "coupon",
      );
      await db
        .delete(productVariants)
        .where(eq(productVariants.id, variant.id));
      assert.equal(await repeat(), "unavailable");
      assert.deepEqual(await cart(), before);
      assert.equal(
        (await customerInvoice(db, a.id, order.id)).items[0].name,
        line.name,
      );
    },
  );
  const [admin] = await db.insert(users).values({ role: "admin" }).returning();
  const make = {
    action: "create",
    submissionId: crypto.randomUUID(),
    subject: "پرسش درباره سفارش",
    body: "نمونه پیام",
  };
  const ticket = await support.writeTicket(db, a.id, make);
  const inbox = (owner, staff = false, id) =>
    support.ticketInbox(db, owner, staff, 1, id);
  const reply = {
    action: "reply",
    id: ticket,
    submissionId: crypto.randomUUID(),
    body: "پاسخ نمونه",
  };
  await t.test(
    "ticket creation validates, deduplicates and enforces the database role",
    async () => {
      assert.ok(ticket);
      assert.equal(
        await support.writeTicket(db, a.id, { ...make, subject: " " }),
        undefined,
      );
      assert.equal(await support.writeTicket(db, a.id, make), ticket);
      assert.equal((await inbox(a.id)).rows.length, 1);
      assert.equal((await inbox(b.id)).rows.length, 0);
      assert.equal(await inbox(b.id, true), undefined);
      assert.equal(await inbox(b.id, false, ticket), undefined);
      assert.equal(
        await support.writeTicket(db, b.id, { ...reply, staff: true }),
        undefined,
      );
      assert.equal(
        await support.writeTicket(db, b.id, { action: "close", id: ticket }),
        undefined,
      );
      assert.equal((await inbox(admin.id, true, ticket)).messages.length, 1);
    },
  );
  await t.test(
    "staff reply changes state and produces exactly one private notification",
    async () => {
      const placed = await support.notificationInbox(db, a.id, 1);
      assert.equal(placed.rows.length, 1);
      assert.equal(placed.rows[0].href, "/my-account/orders/order/" + order.id);
      assert.equal(await support.writeTicket(db, admin.id, reply), ticket);
      assert.equal(await support.writeTicket(db, admin.id, reply), ticket);
      const thread = await inbox(a.id, false, ticket);
      assert.equal(thread.ticket.status, "answered");
      assert.deepEqual(
        thread.messages.map((m) => m.staff),
        [false, true],
      );
      const notifications = await support.notificationInbox(db, a.id, 1);
      assert.equal(notifications.rows.length, 2);
      const notice = notifications.rows.find((n) => n.href.endsWith(ticket));
      assert.equal(await support.unreadCount(db, a.id), 2);
      assert.equal(
        (await support.notificationInbox(db, b.id, 1)).rows.length,
        0,
      );
      assert.equal(await support.markRead(db, b.id, notice.id), false);
      assert.equal(await support.markRead(db, a.id, notice.id), true);
      assert.equal(await support.markRead(db, a.id, notice.id), false);
      assert.equal(await support.unreadCount(db, a.id), 1);
    },
  );
  await t.test(
    "customer follow-up reopens queue, closed threads are immutable",
    async () => {
      await support.writeTicket(db, a.id, {
        ...reply,
        submissionId: crypto.randomUUID(),
        staff: true,
      });
      const thread = await inbox(admin.id, true, ticket);
      assert.equal(thread.messages.at(-1).staff, false);
      assert.equal(thread.ticket.status, "open");
      assert.equal(
        await support.writeTicket(db, admin.id, {
          action: "close",
          id: ticket,
        }),
        ticket,
      );
      assert.equal(
        await support.writeTicket(db, a.id, {
          ...reply,
          submissionId: crypto.randomUUID(),
        }),
        undefined,
      );
      assert.equal((await inbox(a.id, false, ticket)).ticket.status, "closed");
      assert.equal(await support.unreadCount(db, a.id), 2);
      await db
        .update(users)
        .set({ role: "user" })
        .where(eq(users.id, admin.id));
      assert.equal(await inbox(admin.id, true, ticket), undefined);
    },
  );
});
