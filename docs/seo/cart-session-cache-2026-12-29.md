# Session, cart and private cache review — 2026-12-29

Branch: `feat/web-performance-cwv`. Base: `7db916e` (includes the user's import-order/clean-code commit). No main merge or deploy.

## Findings and changes

- Cart read functions formerly accepted a caller-supplied optional session from a module marked `"use server"`. A missing session on the cart, product and order/checkout paths meant the guest cookie could be used instead of the verified account. Move reads to `lib/services/cart.service.ts` (server-only, no exported server actions) with explicit verified session/null. Keep fresh authentication in mutation actions. Order creation reads the cart for the already verified user. Direct guest checkout redirects to sign-in.
- Account cart creation formerly stored the guest cookie too; the session-create hook looked up any row by this cookie and could transfer a row already owned by another account. New carts use only one owner identity (account ID or guest cookie); the existing nullable DB column needs no migration. Transfer only an unowned guest row, lock it and perform the existing replacement in one transaction. Historical account rows with a guest cookie are not eligible for transfer.
- Preserve the existing replacement policy on sign-in (guest cart replaces the user's existing cart rather than combining line items). No new merge/price/payment policy is inferred.
- `getRenderSession` verifies an existing Better Auth cookie and uses React request-scoped memoization for header/product/cart/review/checkout. A request without a session cookie skips authentication verification in the render. Fresh mutation authentication remains separate. Header and product detail read only line items, with React render-scope memoization; the cart mutation read does not cache.
- Send only the cart view fields to the browser, never the cart owner ID or guest cookie. Product controls receive items only. Public settings remain on their existing tagged 300-second cache; no persistent session/cart/product stock/price cache, CDN or Next Cache Components change.

Reference: Next.js data-security guidance (server-only data access and server action verification): https://nextjs.org/docs/app/guides/data-security

## Validation

- `npx tsc --noEmit` and `npm run build` (Next 16.5.3) passed using non-production fixture environment values. Dynamic shop, cart, checkout and product routes retained. Build server-reference manifest lists only add/remove cart mutations from cart.actions; no session-parameterized cart read action.
- 16 unit tests passed (including 4 new cart identity/transfer/validation/order tests); existing heading, category, contact and public data tests passed. Transaction rollback and cart ownership tests use mocked DB boundaries, not an actual PostgreSQL transaction.
- Production server HTTP smoke with a read-only synthetic PostgreSQL driver fixture: renderedHome (homepage+robots) passed; home/cart for two guest cookie identities plus an unrelated cookie passed (correct count, no other user's product, no serialized cookie, no public cache); guest checkout sign-in redirect verified (streamed response). Fixture rejects writes. No real DB, payment, SMS or email operations. Full rendered SEO suite with actual local DB remains to be run.
- Existing stock/price snapshot policy, coupon redemption concurrency and order/payment atomicity are not redesigned or proven by this work. Existing replacement policy still replaces rather than combines guest/account carts; verify desired behavior manually. No schema migration, dependency or lockfile change.

## Local verification

```bash
git pull --ff-only origin feat/web-performance-cwv
npm run build
npm run start
# Other terminal:
node --test tests/performance/publicData.test.mjs tests/performance/cartIdentity.test.mjs tests/seo/headingOrder.test.mjs
node --import tsx --test tests/performance/contactValidation.test.ts tests/seo/projectCategoryLandings.test.ts
node tests/performance/renderedHome.check.mjs http://localhost:3000/
node tests/seo/renderedSeo.check.mjs http://localhost:3000
```

With non-production test accounts/data: add/remove items as guest, check quantity in product/line count in header and cart, sign in with a guest cart, confirm matching cart on product/cart/checkout, sign out, sign in as a different test account in the same browser and verify ownership separation. Check guest direct checkout redirects and coupon/apply/remove on a signed-in test cart. Inspect the final checkout summary without submitting a live payment or creating real customer orders. Confirm cart responses are not shared by CDN/proxy. Test visual/UI behavior manually. Next stage: final performance bundle/cache review, Lighthouse production-build comparison and regression before user authorizes merge/deploy.
