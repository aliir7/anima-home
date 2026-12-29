import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { transformSync } from "esbuild";
import { createElement, Fragment } from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { getSessionCookie } from "better-auth/cookies";

// Exercise the real action modules while substituting only their runtime boundaries.
// This does not claim to test Next's real Data Cache, authentication or PostgreSQL.
function loadModule(path, dependencies) {
  const source = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const { code } = transformSync(source, { loader: path.endsWith(".tsx") ? "tsx" : "ts", jsx: "automatic", format: "cjs" });
  const module = { exports: {} };
  const resolve = (id) => {
    assert.ok(Object.hasOwn(dependencies, id), `unexpected dependency: ${id}`);
    return dependencies[id];
  };
  new Function("require", "module", "exports", code)(resolve, module, module.exports);
  return module.exports;
}

test("public settings reuse a successful read, never cache a DB failure, and expire on admin write", async () => {
  let row = { phonePrimary: "initial" };
  let reads = 0;
  let writes = 0;
  let reject = false;
  let admin = true;
  let fresh = false;
  let cached;
  let tag;
  let expired = 0;
  const db = {
    query: { siteSettings: { findFirst: async ({ columns }) => {
      if (columns.id) return { id: "singleton" };
      reads++;
      assert.deepEqual(Object.keys(columns).sort(), ["address", "aparatUrl", "bleUrl", "email", "instagramUrl", "phonePrimary", "phoneSecondary", "telegramUrl", "whatsappUrl", "youtubeUrl"]);
      if (reject) throw new Error("fixture DB unavailable");
      return row;
    } } },
    update: () => ({ set: (data) => ({ where: async () => { row = data; writes++; } }) }),
  };
  const actions = loadModule("lib/actions/settings.actions.ts", {
    "@/db": { db }, "@/db/schema": { siteSettings: { id: "id" } },
    "drizzle-orm": { eq: () => "predicate" },
    "next/cache": {
      revalidatePath: () => {},
      unstable_cache: (fn, keys, options) => {
        assert.equal(options.revalidate, 300);
        assert.equal(keys[0], options.tags[0]);
        tag = options.tags[0];
        return async () => {
          if (!fresh) { cached = await fn(); fresh = true; }
          return cached;
        };
      },
      updateTag: (value) => { assert.equal(value, tag); fresh = false; expired++; },
    },
    "next/server": { connection: async () => {} },
    react: { cache: (fn) => fn },
    "../auth/authGuard": { requireAdmin: async () => { if (!admin) throw Error("forbidden"); } },
    "../validations/settingsValidations": { updateSiteSettingsSchema: { safeParse: (data) => ({ success: true, data }) } },
    "../utils/formatError": { formatError: String },
  });
  reject = true;
  // Suppress expected fixture error output only, not errors in the application.
  const originalError = console.error;
  try { console.error = () => {}; await actions.getSiteSettings(); }
  finally { console.error = originalError; }
  reject = false;
  assert.equal((await actions.getSiteSettings()).phonePrimary, "initial");
  assert.equal((await actions.getSiteSettings()).phonePrimary, "initial");
  assert.equal(reads, 2);
  admin = false;
  assert.equal((await actions.updateSiteSettings({ phonePrimary: "blocked" })).success, false);
  assert.equal(writes, 0);
  assert.equal(expired, 0);
  admin = true;
  assert.equal((await actions.updateSiteSettings({ phonePrimary: "updated" })).success, true);
  assert.equal(writes, 1);
  assert.equal(expired, 1);
  assert.equal((await actions.getSiteSettings()).phonePrimary, "updated");
  assert.equal(reads, 3);
});

test("cart counts skip missing identity, retain guest/account isolation and read only items", async () => {
  let cartId;
  let cookiesRead = 0;
  const calls = [];
  const items = [{ qty: 3 }, { qty: 5 }];
  const actions = loadModule("lib/services/cart.service.ts", {
    "server-only": {},
    react: { cache: (fn) => fn },
    "@/db": { db: { query: { carts: { findFirst: async (args) => { calls.push(args); return { items }; } } } } },
    "@/db/schema": { carts: { userId: "userId", sessionCartId: "sessionCartId" } },
    "drizzle-orm": { eq: (...args) => ["eq", ...args], and: (...args) => ["and", ...args], isNull: (arg) => ["null", arg] },
    "next/headers": { cookies: async () => { cookiesRead++; return { get: () => cartId && { value: cartId } }; } },
  });
  assert.equal(await actions.getCartItemsCount(null), 0);
  assert.equal(calls.length, 0);
  cartId = "guest-fixture";
  assert.equal(await actions.getCartItemsCount(null), 2);
  assert.deepEqual(calls.at(-1), { where: ["and", ["eq", "sessionCartId", cartId], ["null", "userId"]], columns: { items: true } });
  const before = cookiesRead;
  assert.equal(await actions.getCartItemsCount({ user: { id: "user-fixture" } }), 2);
  assert.equal(cookiesRead, before);
  assert.deepEqual(calls.at(-1), { where: ["eq", "userId", "user-fixture"], columns: { items: true } });
  await actions.getMyCart({ user: { id: "user-fixture" } });
  assert.deepEqual(calls.at(-1), { where: ["eq", "userId", "user-fixture"] });
});


test("header renders an ordinary guest link and verifies session cookies before choosing an account", async () => {
  let cookie = "";
  let session = null;
  let checks = 0;
  const counts = [];
  const linkProps = [];
  const Empty = () => null;
  const authGuard = loadModule("lib/auth/authGuard.ts", {
    "react": { cache: (fn) => fn },
    "better-auth/cookies": { getSessionCookie },
    "next/headers": { headers: async () => new Headers({ cookie }) },
    "next/navigation": { redirect: () => { throw Error("redirect"); } },
    "../auth": { auth: { api: { getSession: async () => { checks++; return session; } } } },
  });
  const Header = loadModule("components/shared/Header/Header.tsx", {
    "react/jsx-runtime": jsxRuntime,
    "@/lib/services/cart.service": { getCartItemsCount: async (value) => { counts.push(value); return 0; } },
    "@/lib/auth/authGuard": authGuard,
    "lucide-react": { LogIn: Empty, ShoppingCart: Empty },
    "next/link": { default: ({ prefetch, children, ...props }) => { linkProps.push({ ...props, prefetch }); return createElement("a", props, children); }, __esModule: true },
    "./HeaderAccount": { default: ({ accountHref }) => createElement("span", { "data-account": accountHref }), __esModule: true },
    "./Logo": { default: Empty, __esModule: true },
    "./MobileBottomNav": { default: ({ accountHref }) => createElement("nav", { "data-mobile-account": accountHref }), __esModule: true },
    "./ModeToggle": { default: Empty, __esModule: true },
    "./NavBar": { default: Empty, __esModule: true },
    "./PublicShell": { PublicHeaderFrame: ({ children }) => createElement(Fragment, null, children) },
  }).default;
  const render = async () => renderToStaticMarkup(await Header());
  const guest = await render();
  assert.equal(checks, 0);
  assert.equal(counts.at(-1), null);
  assert.match(guest, /href="\/sign-in"/);
  assert.doesNotMatch(guest, /data-account=/);
  assert.equal(linkProps.find((link) => link.href === "/sign-in").prefetch, false);
  assert.equal(linkProps.find((link) => link.href === "/shop/cart").prefetch, false);
  cookie = "__Secure-better-auth.session_token=fixture";
  const rejected = await render();
  assert.equal(checks, 1);
  assert.match(rejected, /href="\/sign-in"/);
  session = { user: { id: "fixture", role: "admin" } };
  const admin = await render();
  assert.equal(checks, 2);
  assert.equal(counts.at(-1), session);
  assert.match(admin, /data-account="\/admin"/);
  assert.match(admin, /data-mobile-account="\/admin"/);
  session = { user: { id: "fixture", role: "user" } };
  const customer = await render();
  assert.equal(checks, 3);
  assert.match(customer, /data-account="\/my-account"/);
});
