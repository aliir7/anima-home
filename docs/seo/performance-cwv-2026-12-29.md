# Homepage performance / CWV checkpoint — 2026-12-29

Branch: `feat/web-performance-cwv`, based on pending SEO metadata/headings commit `48cc3ff`. Do not merge to main until local review and explicit approval.

## Baseline and changes

The supplied production Lighthouse reports (2026-12-27, before the latest SEO deployment) scored mobile 92/97/100/100 and desktop 98/97/100/92 (performance/accessibility/best practices/SEO). Mobile lab TBT was 317.5 ms, LCP 1.65 s and CLS 0.0058. Desktop robots audit timed out; this does not establish a robots.txt defect.

- Accessible names match visible bilingual logo and sign-in text; footer attribution link is distinguishable without color.
- Public site settings: explicit column allowlist, five-minute Next Data Cache TTL, tag expiry after successful authorized admin update, no cached database-error fallback. Runtime boundary retained to avoid DB queries during build.
- Session-cookie absence skips redundant session verification in the header; an existing cookie is never treated as proof of authentication. Guest account link is server-rendered; signed-in menu still handles account/logout.
- Cart badge reads only items and keeps separate customer/guest lookup; no private data is put in shared cache. Only cart/account prefetch is disabled; public navigation retains its default behavior.
- Removed unused root TooltipProvider; the admin sidebar continues to own its own provider. Theme and notifications unchanged.
- No schema, dependencies, fonts, assets, CDN settings or image optimizer configuration changes. Hero AVIF quality 80 instead of 85 saved only 1,204 bytes in the local 750px sample; retained the existing quality.

## Verification

Same local Next production build and controlled read-only database fixture, comparing SEO base and final implementation (not live production):

| Check | Before | After |
|---|---:|---:|
| Mobile target axe violations | 2 | 0 |
| Mobile observed RSC prefetch requests | 12 | 8 |
| Mobile decoded JS resource bytes | 728,308 | 714,656 |
| Homepage analyzer attributed compressed JS bytes | 328,614 | 323,462 |

The two targeted axe rules also passed on desktop. Keyboard slider changed to 51 on mobile/desktop, no horizontal overflow or browser JS errors. Three fixture homepage requests reused one public settings DB read; cart remained request-specific. Final Next analyzer export and production build completed; homepage and robots rendered checks passed. Three performance unit tests and four existing category landing tests passed. No live DB writes or migrations; fixture validation is not a production Lighthouse or full accessibility audit. Existing TypeScript/ESLint peer incompatibility required a temporary local npm legacy-peer install; lint could not be completed, and no package manifest/lockfile was changed.

## Review with the normal environment

From the branch, use the project's usual local environment and existing database credentials:

```bash
node --test tests/performance/publicData.test.mjs
node --import tsx --test tests/seo/projectCategoryLandings.test.ts
npm run build
npm run start
# In another terminal:
node tests/performance/renderedHome.check.mjs http://localhost:3000/
node tests/seo/renderedSeo.check.mjs http://localhost:3000
```

Manually verify guest/customer/admin sessions, guest-to-user cart merge and checkout, then update a test site setting through admin and verify it becomes visible on public pages. Repeat mobile and desktop Lighthouse in identical clean production conditions, ideally three runs per device; compare medians and verify robots.txt on production. Review real-user CWV separately in Search Console when sufficient data is available. Merge/deploy only after approval.

## Follow-up: local shop heading assertion

The user's local performance unit and rendered-home checks all passed. Their rendered SEO run twice stopped at `/shop starts with H1` (actual 2). Reproduced on the existing production build with a read-only empty database fixture and delayed shop queries. The raw HTML included the shared footer (three H2s) before the streamed shop segment (H1, H2, H2); the page's main placeholder was mapped to that later segment. The original regex inspected the order of network-delivered markup instead of the independent page content hierarchy.

The heading check now excludes the shared footer only for heading order, while retaining the whole-document single-H1 assertion, page H2 requirement and no-skipped-level assertion. No site component, style, metadata or runtime code changed. Four focused regression tests passed, including genuine failures and both footer delivery orders. The rendered SEO suite passed with the empty fixture (no product/project/category detail samples available); the three performance and four category landing unit tests also passed. Browser DOM confirmation was unavailable in this environment because the local Chromium executable was missing. Re-run the rendered suite against the real local database before merge:

```bash
node --test tests/seo/headingOrder.test.mjs
node tests/seo/renderedSeo.check.mjs http://localhost:3000
```
