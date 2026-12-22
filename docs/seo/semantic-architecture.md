# Semantic SEO and GEO architecture — 2026-12-12

## Evidence and scope
- Category IDs are from the owner-provided 2026-12-06 categories export. The classic/neoclassical category is shared. Do not split it using title substring heuristics. Production membership and nonempty project lists are checked at request time.
- The previous GSC baseline had sparse visible query data, mainly brand terms. Keyword ideas below are editorial hypotheses, not measured search volumes or guaranteed ranking opportunities.
- A qualitative Persian search-result sample on 2026-12-12 showed portfolio/service pages mixed with informational/comparison pages. Examples: https://aminachoob.com/ (classic/neoclassical), https://azarakhshdecor.com/ (modern cabinet), https://kabinetdart.com/home-coffee-bar/ (coffee bar), https://karinadecor.com/ (TV wall). These are market intent examples, not claims about Anima Home or ranked competitor benchmarks.
- Public slugs use stable English paths, independent of stored DB slugs. Keep published detail URLs and UUID filters intact. No migrations or production deployment. Public project queries opt in to nonblank SEO slugs.

## Keyword ownership
| URL (under /projects/category/ unless specified) | Primary target | Supporting intent |
| --- | --- | --- |
| / (homepage) | طراحی و اجرای کابینت و دکوراسیون داخلی | brand and commercial service |
| /projects | پروژه‌های کابینت و دکوراسیون داخلی | cross-category portfolio |
| classic-neoclassical-cabinets | نمونه‌کار کابینت کلاسیک و نئوکلاسیک | کابینت نئو کلاسیک، تفاوت سبک کلاسیک و نئوکلاسیک، مدل و رنگ |
| modern-cabinets | نمونه‌کار کابینت مدرن | طراحی کابینت مدرن، چیدمان و فرم درب |
| interior-design | نمونه‌کار دکوراسیون داخلی | طراحی داخلی، دکور چوبی |
| tv-wall | طراحی تی‌وی‌وال و میز تلویزیون | تی وی وال، دیوار پشت تلویزیون |
| coffee-bar | طراحی کافی‌بار خانگی | کافی بار، کابینت کافی‌بار |
| wardrobe-shoe-cabinet | نمونه‌کار کمد دیواری و جاکفشی | طراحی کمد، کمد و جا کفشی |
| /projects/[seoSlug] | project-specific long-tail | verified material, color, layout and distinctive features |

## Metadata editorial policy
Category SEO titles and meta descriptions use service-focused wording without نمونه‌کار. The existing visible portfolio headings remain unchanged. SEO titles and visible headings have separate fields; the metadata helper appends the brand suffix. This rule also applies to Open Graph and Twitter metadata for category landings.

## Technical and semantic policy
Category landing eligibility is derived from distinct category IDs of projects with nonblank SEO slugs (enforced category foreign key). Public listing/count queries use the same slug condition before pagination. Missing, empty, unknown or invalid pages return notFound. Existing UUID filter pages stay noindex. New pages have self-referencing canonical URLs, distinct title/H1/intro, a visible answer to a relevant question on page 1, crawlable pagination, real project cards, BreadcrumbList and CollectionPage/ItemList connected to the existing WebSite and Organization IDs. Only eligible first pages are added to sitemap. No invented prices, claims, reviews, localities or schema-only FAQ.
The projects index exposes crawlable links to every eligible category, including categories outside the first page of cards. Project detail breadcrumbs and JSON-LD include the mapped category and retain the link to all projects. Pagination breadcrumbs distinguish page 2 and later. Organization and WebSite have consistent Persian and English names. Queries opt in to public slug filtering; admin query defaults and database schema are unchanged.
Google references: https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading ; https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

## Acceptance tests (npm)
- npx tsx --test tests/seo/projectCategoryLandings.test.ts
- npx tsc --noEmit ; npm run build ; npm run start
- Check all six routes against actual current DB membership: nonempty categories 200, empty/missing category not found, unknown slug not found.
- Verify page 1 canonical without page=1, valid page 2 self canonical, invalid/repeated/out-of-range page not found and noindex. Check actual links in rendered HTML.
- Check sitemap lists only eligible category page-1 URLs once; existing public URLs remain. Legacy UUID filters remain noindex.
- Verify project card eyebrow links, detail CTA, projects breadcrumb, pagination and contact links; compare existing desktop/mobile screenshots. New pages are visible pages, not hidden SEO text.
- Validate JSON-LD and metadata; confirm current data IDs and editorial wording before publishing.
- Confirm category navigation and sitemap include the same category set. A project with blank seoSlug must be excluded before public pagination and counting; admin listing remains unchanged. Check invalid and out-of-range URLs and confirm noindex in rendered HTML, including streamed not-found responses.
- No build or real DB runtime tests claimed in this document. No confirmed search volume. Further project-specific content, image SEO, local SEO, GEO visibility measurement and CWV remain.
