# Final performance and regression review — 2026-12-29

Branch: `feat/web-performance-cwv`. Runtime reviewed at `eac14d9`, including the user's clean-code commit. Scope: public website and guest cache/checkout regression; comparison of all 44 page routes in production build diagnostics. Operational review only; no further runtime refactor, dependency, DB schema, CDN configuration, main merge or deployment. The owner confirmed the previous session/cart local tests passed.

## Original Lighthouse reports (production, 2026-12-27)

Lighthouse 13.6.0; these are the user's submitted reports, not newly measured results.

| Metric | Mobile | Desktop |
|---|---:|---:|
| Performance | 92 | 98 |
| Accessibility | 97 | 97 |
| Best practices | 100 | 100 |
| SEO | 100 | 92 |
| LCP | 1,651 ms | 934 ms |
| TBT | 317.5 ms | 3 ms |
| CLS | 0.0058 | 0.0216 |
| Server response audit | 1,061 ms | 75 ms |
| Speed Index | 3,044 ms | 1,281 ms |

Mobile's original bottlenecks were document latency and JavaScript/main-thread work. LCP/CLS were already good in that lab run; TBT is not field INP. Desktop SEO robot audit timed out; the previous rendered robots checks passed. The original unused JavaScript opportunity (26,306 B mobile) was predominantly React DOM, and legacy JS (14,004 B mobile) was Next framework polyfills. Do not remove framework compatibility or claim all unused code is removable. Image delivery estimate was only 12,519 B mobile; hero sizing/quality previously checked and preserved.

## Bundle before vs final

Source: fresh Next.js 16.5.3 Turbopack production builds, SEO baseline `48cc3ff` and final runtime `eac14d9`, `.next/diagnostics/route-bundle-stats.json` field `firstLoadUncompressedJsBytes`. This is build-time first-load uncompressed JS, not actual transfer or Lighthouse performance. All 44 common page-route entries decreased; none increased.

| Route | Before bytes | Final bytes | Change |
|---|---:|---:|---:|
| / | 736245 | 721965 | -1.94% |
| /about | 733339 | 719059 | -1.95% |
| /faq | 742590 | 728310 | -1.92% |
| /contact | 1258790 | 1166664 | -7.32% |
| /materials | 744892 | 724162 | -2.78% |
| /projects | 751492 | 726443 | -3.33% |
| /projects/category/[slug] | 738442 | 724162 | -1.93% |
| /projects/[seoSlug] | 805186 | 790937 | -1.77% |
| /shop | 752405 | 728281 | -3.21% |
| /shop/products/[seoSlug] | 935977 | 758001 | -19.01% |
| /shop/cart | 751104 | 736799 | -1.90% |
| /privacy, /terms | 733339 | 719059 | -1.95% |

### Final analyzer scope and remaining candidates

Fresh `next analyze --output --snapshot final-review-eac14d9`, export piped to gzip with pipefail: success. Whole-app v1 graph (52 routes), public route size review, membership scan of all emitted client JS including async chunks: 822 exact route-output records and 90 not_a_chunk; no unsupported client-JS chunk records. The non-chunk records are not asserted to have exact module membership. Per-route attribution counts unique (client filename, source path) compressed part bytes, including async outputs, not initial network requests.

- Homepage: 323,062 bytes attributed compressed; Next framework 226,702 (~70%). Shared navigation/theme/toast behavior retained. No further framework/polyfill removal.
- Product detail: 339,566 attributed bytes; previous removal of client Markdown parser and unnecessary cart payload is retained.
- Contact: 476,575 attributed bytes, Zod 134,660 and react-hook-form 15,947. These are currently needed by the form validation workflow; no speculative validator rewrite.
- Project detail: 977,520 attributed bytes (all outputs); dashjs 238,403, hls.js 179,209, media-chrome 70,472. `VideoPlayer.tsx` uses ReactPlayer only when the project has videos, supports existing uploaded/external URLs. This is a separate media-loading opportunity, not proof of initial network transfer. Changing player/provider behavior or lazy-init timing needs a separate interactive test and approval; no change.
- Public page headers have runtime cookies/headers. Full-route HTML caching or Cache Components migration is not justified in this release. No graph cut proposed in this final regression-only review (remaining large domains are framework, validation and optional media; no behavior-preserving boundary proven). Previous targeted client changes and their tests are documented in internal-performance-2026-12-29.md.

### Client dependency scan

Known public routes: no emitted DB connection factory, Postgres driver, Better Auth server implementation, cart service, S3/SMTP/SMS SDK or private action implementation identified in exact client-JS memberships. This is a scoped build scan, not a penetration test. The action client wrapper is a generated reference, not a server implementation. Actual production static chunks were checked against the build's server-reference manifest: source actions userSignOut (HeaderAccount), submitContactForm (ContactForm), add/removeItemToCart (cart hook), createReview/getProductReviews (review UI), apply/removeCouponFromCart (coupon UI), createOrderAndHandlePayment (checkout) each appear as createServerReference stubs; no session-parameterized cart read appears as a server action.

| Source + client importer | Emitted identity/actual build evidence | Routes | Compressed bytes | Disposition |
|---|---|---|---:|---|
| auth.actions userSignOut / HeaderAccount | generated data:8854a9; userSignOut ID in compiled createServerReference stub | shared public header | 156 homepage for generated part | suppressed reference |
| user.actions submitContactForm / ContactForm | action manifest ID in compiled createServerReference | /contact | individual stub attribution unavailable | suppressed reference, size gap |
| cart.actions add/remove / useCartActions; review.actions create/get / review UI | action manifest IDs in compiled createServerReference | /shop/products/[seoSlug], /shop/cart | individual stub attribution unavailable | suppressed references, size gap |
| coupon.actions apply/remove / CouponForm; order.actions createOrderAndHandlePayment / PlaceOrderForm | action manifest IDs in compiled createServerReference | /shop/cart, /shop/checkout/place-order | individual stub attribution unavailable | suppressed references, size gap |
| Other auth/account/admin form actions | generated references in emitted outputs, manifest/ID occurrences; individual identities not reconciled | auth/account/admin | unverified individual attribution | unverified mapping, no server implementation identified |
| DB schema declarations and drizzle-orm / ORM-derived validation schemas | real app-client members, intentional form validation schemas; no DB connection/driver in known outputs | /admin/categories, /admin/materials, /admin/projects/[id], /admin/projects/new, /forgot-password, /my-account/email, /reset-password/[token], /sign-in, /sign-up | individual attribution not measured here | suppressed declarations; optional later auth/admin bundle review |

Possible server-only leaks: none established in the scoped public inspection. Evidence gaps: non-chunk output membership; generated identity vs actual-build action-ID individual size joins; full private-route security review not claimed. No user/account/payment data was inspected.

## Cache disposition and release guards

- Public settings only: server cache 300s, tag invalidation on successful admin write. Request-memoized catalog details/categories/session/cart line items are not a persistent shared private cache. Product price/stock, account, checkout and cart are not newly shared-cached. Keep CDN from overriding private/no-store HTML; static asset cache behavior unchanged. See https://nextjs.org/docs/app/guides/cdn-caching and https://nextjs.org/docs/app/guides/migrating-to-cache-components.
- Added bundleBudget.check.mjs with the measured final public route references and 5% headroom; intentionally chosen review threshold, not a Google ranking metric. Next diagnostics is a version-specific build artifact; fail explicitly if format/route missing. Known future intentional bundle growth requires review of the reference. Does not constrain admin/auth routes.
- Added renderedCache.check.mjs: verify six public/guest routes have private/no-store, no public/s-maxage, guest header.
- Added lighthouseCompare.mjs and three unit tests: report baseline vs current median, prevent mixed devices / page path and failed/incomplete reports, warn on origins/settings/version, handle zero TBT/CLS. Does not convert TBT into INP or enforce noisy scores. User can compare new JSON exports locally without adding dependencies.

## Final checks performed

- Fresh Production build, TypeScript, 19 unit tests, 13 bundle budget checks passed. Synthetic oversized bundle rejected as expected.
- Actual Next production HTTP server using read-only synthetic DB fixture (empty catalogue, two guest carts): renderedHome 2, renderedCache 6, renderedSEO 14 available checks (no indexable project/product/category detail samples), guest cookie isolation/private response and checkout redirect 7 passed. No real database, payment, SMS or email actions. User's prior successful real local tests apply to the runtime at eac14d9; this commit adds test and docs only.
- Browser / Lighthouse limitation: environment's Chromium launcher exists but its executable is missing. No new Lighthouse score or new field CWV measured. The initial production reports and a local fixture build would not be a controlled comparison anyway. Do not report the code-size change as Lighthouse score improvement. User review of actual production-build Lighthouse remains the last acceptance step before authorizing merge/deploy. Re-run real production Lighthouse after deployment to compare same origin/conditions.

## Local final acceptance (no deploy)

```bash
git pull --ff-only origin feat/web-performance-cwv
npm run build
node tests/performance/bundleBudget.check.mjs
node --test tests/performance/publicData.test.mjs tests/performance/cartIdentity.test.mjs tests/performance/lighthouseCompare.test.mjs tests/seo/headingOrder.test.mjs
node --import tsx --test tests/performance/contactValidation.test.ts tests/seo/projectCategoryLandings.test.ts
npm run start
# Other terminal:
node tests/performance/renderedHome.check.mjs
node tests/performance/renderedCache.check.mjs http://localhost:3000
node tests/seo/renderedSeo.check.mjs http://localhost:3000
```

Run browser Lighthouse in Incognito/fresh Chrome with extensions disabled, same four categories (Performance, Accessibility, Best Practices, SEO), mode Navigation, separate mobile and desktop on http://localhost:3000/. Use actual normal local environment, production build, not next dev. Ideally three runs for each device under identical settings; export JSONs. Initial Lighthouse reports were run on live domain and comparison before deployment is indicative, not a controlled production comparison. To compare one device:
```bash
node tests/performance/lighthouseCompare.mjs anima-home.ir-mobile.json mobile-final-1.json mobile-final-2.json mobile-final-3.json
node tests/performance/lighthouseCompare.mjs anima-home.ir-desktop.json desktop-final-1.json desktop-final-2.json desktop-final-3.json
```
Alternatively send JSONs to assistant. Do not merge or deploy until explicit owner approval.
