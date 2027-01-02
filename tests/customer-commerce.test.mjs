// No application pool, transport, storage or payment provider is loaded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { transformSync } from "esbuild";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as orm from "drizzle-orm";
import * as schema from "../db/schema/index.ts";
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
  await db
    .insert(carts)
    .values({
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
      assert.deepEqual((await book.checkoutAddress(db, a.id)).address, { ...legacy, country: "ایران" });
      assert.deepEqual((await db.query.users.findFirst({where:eq(users.id,a.id)})).address,legacy);
      assert.deepEqual(
        (await db.select().from(orders))[0].shippingAddress,
        second,
      );
    },
  );
});
