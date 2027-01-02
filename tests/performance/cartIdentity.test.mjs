import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { transformSync } from "esbuild";
import z from "zod/v4";

function load(path, dependencies) {
  const source = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const { code } = transformSync(source, { loader: "ts", format: "cjs" });
  const module = { exports: {} };
  new Function("require", "module", "exports", code)((id) => {
    assert.ok(Object.hasOwn(dependencies, id), `unexpected dependency: ${id}`);
    return dependencies[id];
  }, module, module.exports);
  return module.exports;
}

const carts = { id: "id", userId: "userId", sessionCartId: "sessionCartId" };
const predicates = {
  eq: (field, value) => (row) => row[field] === value,
  isNull: (field) => (row) => row[field] === null,
  and: (...checks) => (row) => checks.every((check) => check(row)),
};
const customer = (id) => ({ user: { id } });

function fixture() {
  let rows = [
    { id: "A", userId: "alice", sessionCartId: "old-cookie", items: [{ qty: 1 }] },
    { id: "B", userId: "bob", sessionCartId: null, items: [{ qty: 2 }] },
    { id: "G", userId: null, sessionCartId: "guest-cookie", items: [{ qty: 3 }] },
  ];
  let cookie = "old-cookie";
  let failUpdate = false;
  let transactions = 0;
  let locks = 0;
  let reads = 0;
  const db = {
    query: { carts: { findFirst: async ({ where, columns }) => {
      reads++;
      const row = rows.find(where);
      return row && (columns ? { items: row.items } : { ...row });
    } } },
    transaction: async (run) => {
      transactions++;
      const before = structuredClone(rows);
      try {
        await run({
          select: () => ({ from: () => ({ where: (where) => ({
            limit: () => ({ for: async (mode) => {
              assert.equal(mode, "update");
              locks++;
              return rows.filter(where).slice(0, 1).map(({ id }) => ({ id }));
            } }),
          }) }) }),
          delete: () => ({ where: async (where) => { rows = rows.filter((row) => !where(row)); } }),
          update: () => ({ set: (data) => ({ where: async (where) => {
            if (failUpdate) throw Error("write failed");
            rows = rows.map((row) => where(row) ? { ...row, ...data } : row);
          } }) }),
        });
      } catch (error) {
        rows = before;
        throw error;
      }
    },
  };
  const service = load("lib/services/cart.service.ts", {
    "server-only": {},
    "@/db": { db },
    "@/db/schema": { carts },
    "drizzle-orm": predicates,
    "next/headers": { cookies: async () => ({ get: () => cookie ? { value: cookie } : undefined }) },
    react: { cache: (fn) => fn }, // request memoization itself is a framework concern
  });
  return { service, get rows() { return rows; }, get reads() { return reads; },
    get transactions() { return transactions; }, get locks() { return locks; },
    set cookie(value) { cookie = value; }, set failUpdate(value) { failUpdate = value; } };
}

test("cart reads require verified server identity, ignore old account cookies, and never leak ownership in the view", async () => {
  const f = fixture();
  assert.equal(await f.service.getMyCart(null), undefined);
  assert.deepEqual(await f.service.getCartItems(null), []);
  assert.equal((await f.service.getMyCart(customer("alice"))).id, "A");
  assert.equal((await f.service.getMyCart(customer("bob"))).id, "B");
  f.cookie = "guest-cookie";
  assert.equal((await f.service.getMyCart(null)).id, "G");
  assert.equal((await f.service.getMyCart(customer("alice"))).id, "A");
  const view = f.service.toCartView(await f.service.getMyCart(customer("alice")));
  assert.deepEqual(view.items, [{ qty: 1 }]);
  for (const key of ["id", "userId", "sessionCartId"]) assert.ok(!Object.hasOwn(view, key));
  f.cookie = undefined;
  const reads = f.reads;
  assert.equal(await f.service.getCartItemsCount(null), 0);
  assert.equal(await f.service.getMyCart(null), undefined);
  assert.equal(f.reads, reads);
  assert.equal((await f.service.getMyCart(customer("alice"))).id, "A");
});

test("sign-in cannot transfer another account's cart, and true guest transfer is atomic and repeat-safe", async () => {
  const f = fixture();
  const original = structuredClone(f.rows);
  await f.service.adoptGuestCart("bob", "old-cookie");
  assert.deepEqual(f.rows, original);
  f.failUpdate = true;
  await assert.rejects(f.service.adoptGuestCart("bob", "guest-cookie"), /write failed/);
  assert.deepEqual(f.rows, original);
  f.failUpdate = false;
  await f.service.adoptGuestCart("bob", "guest-cookie");
  assert.deepEqual(f.rows, [original[0], { ...original[2], userId: "bob", sessionCartId: null }]);
  const adopted = structuredClone(f.rows);
  await f.service.adoptGuestCart("alice", "guest-cookie");
  assert.deepEqual(f.rows, adopted);
  assert.equal(f.transactions, 4);
  assert.equal(f.locks, 4);
});

test("new cart writes use exactly one identity and authenticated users do not require a guest cookie", async () => {
  const validation = load("lib/validations/cartValidations.ts", { "zod/v4": { default: z, __esModule: true } });
  let session = customer("alice");
  let guestCookie;
  const inserted = [];
  let cookieReads = 0;
  const cartLookups = [];
  const item = { productId: "p", variantId: "v", qty: 1, image: "image", name: "name", slug: "slug", price: 1 };
  const actions = load("lib/actions/cart.actions.ts", {
    "@/db": { db: { insert: () => ({ values: async (row) => inserted.push(row) }) } },
    "@/db/schema": { carts, products: {}, coupons: {} },
    "drizzle-orm": predicates,
    "next/cache": { revalidatePath: () => {} },
    "../auth/authGuard": { getCurrentSession: async () => session },
    "../services/cart.service": {
      getMyCart: async (value) => { cartLookups.push(value); return undefined; },
      getSessionCartId: async () => { cookieReads++; return guestCookie; },
    },
    "../utils/calculateCartPrice": { calculateCartPrice: (items) => ({
      itemsPrice: items[0].price, taxPrice: 0, totalPrice: items[0].price,
    }) },
    "../utils/formatError": { formatError: String },
    "../validations/cartValidations": validation,
    "./product.actions": { findProductWithVariants: async () => ({ title: "product", variants: [{ id: "v", price: 100, stock: 5 }] }) },
  });
  // There is no client-callable read action accepting an arbitrary session.
  assert.deepEqual(Object.keys(actions).sort(), ["addItemToCart", "removeItemFromCart"]);
  assert.equal((await actions.addItemToCart(item)).success, true);
  assert.equal(inserted[0].userId, "alice");
  assert.equal(inserted[0].sessionCartId, null);
  assert.equal(inserted[0].items[0].price, 100);
  assert.equal(cookieReads, 0);
  assert.equal(cartLookups[0], session);

  session = null;
  assert.equal((await actions.addItemToCart(item)).success, false);
  assert.equal(inserted.length, 1);
  guestCookie = "guest-cookie";
  assert.equal((await actions.addItemToCart(item)).success, true);
  assert.equal(inserted[1].userId, undefined);
  assert.equal(inserted[1].sessionCartId, "guest-cookie");
  assert.equal(cartLookups.at(-1), null);
  assert.equal(validation.insertCartSchema.safeParse({ ...inserted[0], sessionCartId: "guest" }).success, false);
  assert.equal(validation.insertCartSchema.safeParse({ ...inserted[0], userId: null }).success, false);
});

test("order creation reads only the verified account cart and rejects an unauthenticated caller before reading", async () => {
  let session = null;
  const reads = [];
  const actions = load("lib/actions/order.actions.ts", {
    "../auth/authGuard": { getCurrentSession: async () => session },
    "../services/cart.service": { getMyCart: async (value) => { reads.push(value); return undefined; } },
    "./user.actions": { getUserById: () => assert.fail("empty cart must stop checkout") },
    "../services/address-book": { checkoutAddress: () => assert.fail("empty cart must stop checkout") },
    "../services/order.service": {},
    "../services/coupon.service": {},
    "../validations/orderValidations": {},
    "@/db": { db: {} },
    "@/db/schema": {},
    "drizzle-orm": predicates,
    "../utils/formatError": { formatError: String },
    "next/cache": {},
    "./payment.actions": {},
    "../constants": {},
    "../utils/generateRandomNumber": {},
    "./sms.actions": {},
  });
  assert.equal((await actions.createOrder()).success, false);
  assert.equal(reads.length, 0);
  session = customer("alice");
  const result = await actions.createOrder();
  assert.equal(result.success, false);
  assert.equal(result.redirectTo, "/shop/cart");
  assert.deepEqual(reads, [session]);
});
