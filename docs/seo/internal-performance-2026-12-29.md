# Public internal routes: performance checkpoint
Baseline branch head: 1f10e51. User confirmed full rendered SEO (22/22), heading (4/4), and performance (3/3) checks on local DB. No merge/deploy until explicit approval.

## Baseline audit
Next 16.5.3 Turbopack analyzer snapshot `cwv-final-20261229` (runtime source unchanged by 1f10e51). Metric: summed source-attributed compressed JS bytes for unique client static output/source-path pairs per route, including async outputs; not initial transfer or CWV.
| Route | Attributed bytes |
|---|---:|
| /projects | 330087 |
| /projects/category/[slug] | 324715 |
| /projects/[seoSlug] | 977898 |
| /shop | 331842 |
| /shop/products/[seoSlug] | 409587 |
| /materials | 328144 |
| /contact | 508688 |
| /about | 322174 |
| /faq | 325808 |

Narrow, source-verified candidates rather than a general graph-cut refactor: ProductDetailsContent is a client root, but it contains no hook or browser API and imports a display-only Markdown parser. Move display to server and preserve gallery, cart and review interactive islands. MaterialsPageContent similarly has no client hooks. Project list and shop list currently hydrate all cards, even when only filter/search controls need hooks. Preserve filters, empty states, canonical links and data order; narrow props to options/children where possible. ContactForm imports a public contact schema through usersValidations, which also initializes unrelated DB-derived auth schemas. Move only the unchanged public contact schema to a small module shared by both client and action; do not change validation/security. Project video route has much larger route attribution, primarily ReactPlayer provider packages including async outputs. Source accepts uploaded and external video URLs; don't change player/provider behavior solely to improve total attributed bytes. No Cache Components adoption, persistent public product/stock cache or image optimizer changes in this phase.

### Baseline client-dependency scan
| Source + importer | Emitted identity | Routes | Compressed bytes | Disposition |
|---|---|---|---:|---|
| HeaderAccount and product/contact actions | lib/actions/data:8854a9 [app-client] | all audited public routes | generated reference (see graph; not implementation byte size) | generated action-client-wrapper dependency, reference-only evidence; individual action mappings to be checked |
| ContactForm -> usersValidations -> schema barrel | db/schema/index.ts, categories.ts, projects.ts [app-client]; drizzle-orm/table.js | /contact | Drizzle ORM attribution 16844 | unintended size on contact; shared schema declarations, not DB connection proof; no private access/security migration |
No DB connection factory, pg driver, Better Auth server implementation or cloud/email SDK identified in known scoped client outputs. Exact memberships on 20–37 static outputs per route, 2 not_a_chunk records each; no claim of exhaustive security review.

## Accepted changes
- Server-render product details, Markdown, shop/project/material cards; keep filters, pagination, images/lightbox and review/cart controls interactive. Review island receives only product ID and rating summary; no extra private cache. Product page starts the independent cart/review/eligibility reads together and removes its unused extra session read. Existing authorization and cart lookup behavior retained.
- First unfiltered projects page and known category first page query list/count in parallel. Other filtered/later pages still validate before reading the list. With controlled 100 ms fixture delays, project categories and count formerly finished ~2–3 ms before list query started; final three queries started within 1 ms (one round instead of two). This is a query-overlap observation, not production latency.
- Shared unchanged contact schema extracted from unrelated user/ORM schemas. Final analyzer client attribution for Drizzle ORM on contact 16,844 → 0 bytes; Markdown family on product 46,195 → 0.
- Desktop axe identified `label-content-name-mismatch` on shop card image link. Added category and discount visible names to link's accessible name without visual changes.
- Reproduced direct `/shop?page=2` redirecting to page 1 on hydration due to SearchInput triggering a search even if URL already had the same query. Fixed by skipping no-op debounced searches; actual input still resets page, and clear works.

## Final results
Baseline and final production builds, read-only PostgreSQL driver fixture with one test project/category/product/material, guest, local Chromium 158, 412×850 mobile / 1440×900 desktop, fresh browser contexts, external requests aborted, no network/CPU throttling. JS measurement: sum of decoded unique script response bodies observed through one second after visible H1, no timing/CWV/transfer claim. Main visible text and h1/h2/h3 lists identical on all 9 mobile pages. Document bytes are included because moving work to server can increase HTML/stream size.

| Route | Decoded JS before → final | Document bytes before → final | Analyzer attributed compressed JS before → final |
|---|---:|---:|---:|
| /projects | 729903 → 718506 | 108706 → 109710 | 330087 → 325662 |
| /projects/category/[slug] | 716853 → 716225 | 113459 → 113459 | 324715 → 324315 |
| /projects/[seoSlug] | 783597 → 782971 | 115590 → 115590 | 977898 → 977499 |
| /shop | 730816 → 720344 | 110580 → 116270 | 331842 → 326855 |
| /shop/products/[seoSlug] | 914388 → 750070 | 112496 → 119726 | 409587 → 339571 |
| /materials | 723303 → 716225 | 100401 → 105042 | 328144 → 324315 |
| /contact | 1237201 → 1158727 | 135265 → 134737 | 508688 → 476575 |
| /about | 711750 → 711122 | 127916 → 127916 | 322174 → 321774 |
| /faq | 721001 → 720373 | 160106 → 160106 | 325808 → 325408 |

After captures `internal-cwv-after-20261229` (completed cleanly) and `internal-cwv-final-20261229` (export succeeded; analyzer logged missing auth.actions server module panic). Treat final attribution as limited build evidence; independent browser results from actual final production build verify changes. Client-dependency scan: no scoped final Drizzle/schema members found on contact, no parser members on product. Generated action stub `data:8854a9` maps to action-client-wrapper; source imports include HeaderAccount/userSignOut, ContactForm/submitContactForm, ProductReviewsSection/getProductReviews, ReviewForm/createReview, cart hook actions. Individual emitted IDs could not be reconciled in analyzer snapshot; unverified, not evidence of private implementation leakage. No broad graph community/min-cut claim: targeted removal of direct display-only importers, known memberships before/after, async video player intentionally excluded from edits.

### Tests
- Next production build and TypeScript passed; 12 unit tests (3 performance, 4 heading, 4 category, 1 contact schema) passed.
- Rendered SEO suite passed 17 available checks (one fixture category/detail each); rendered homepage/robots passed. User's 22-check real-DB run from previous commit is not a test of this commit.
- Mobile and desktop browser tests on all 9 pages: no JS page errors/horizontal overflow, project filter, shop search/empty state, product image selection and Markdown table, project lightbox next/escape, invalid contact form (no message sent). Direct shop page 2 regression passed with 50-count fixture. Targeted desktop axe rules button-name, link-name, image-alt, label-content-name-mismatch, heading-order, label, link-in-text-block: no violations on 9 pages. Not full WCAG/visual audit.
- No schema, DB writes/migration, dependency, lockfile, image quality/optimizer or CDN configuration changes. No persistent stock/product caching or Cache Components adoption. Existing TypeScript/ESLint compatibility issue unchanged. No production Lighthouse or field CWV impact measured. Fixture does not establish signed-in cart, review or checkout behavior. Existing getMyCart() calls without session on cart/product/checkout/order deserve a separate authenticated-cart review, not a speculative change to identity semantics in this performance stage.

### Local review (actual database)
```bash
npm run build
npm run start
# another terminal
node --test tests/performance/publicData.test.mjs tests/seo/headingOrder.test.mjs
node --import tsx --test tests/performance/contactValidation.test.ts tests/seo/projectCategoryLandings.test.ts
node tests/performance/renderedHome.check.mjs http://localhost:3000/
node tests/seo/renderedSeo.check.mjs http://localhost:3000
```
Manual: directly open shop page 2 if enough products; confirm pagination remains, test query/change/clear and browser back; category chips/filters, gallery, product price/stock, Markdown, review UI, material PDF link and invalid contact validation. Then verify guest/customer/admin, guest-to-user cart merge, account cart, checkout and public settings invalidation with safe test data. No production merge/deploy until explicit approval.
