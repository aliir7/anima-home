# Technical SEO / GEO acceptance checklist
Branch: feat/seo-agent-skills. No DB changes, dependency updates, authentication changes or CSS changes.
## Local checks
Use existing environment configuration (do not run migrations or seed). Run npm ci if dependencies need installing, npx tsc --noEmit, npx eslint on changed files (existing next lint script may not work on Next 16), npm run build, npm run start. These are instructions, not claimed executed results.
- /, /shop, /materials, /projects: 200 and self canonical; title suffix once.
- /shop?page=2 and /materials?page=2: if actual data has page 2, self canonical and crawlable pagination href. Page 1 links omit page=1.
- /shop?query=test, /shop?category=<real-id>, /materials?id=<real-id>: noindex, follow; preserve existing filters.
- Invalid page values 0, -1, abc, repeated page and out-of-range pages: not-found UI / status (streamed Next responses may return 200 with noindex).
- /projects/[real-slug], /shop/products/[real-slug]: canonical matches route, no duplicate brand title.
- /sitemap.xml: no private/cart URLs, duplicates or fictitious lastmod; sample URLs return 200.
- /robots.txt: wildcard permits public paths, existing private exclusions retained; search bots not separately blocked. No changes to training policy.
- Inspect source/rendered HTML and validate JSON-LD: Organization, WebSite, project WebPage and CreativeWork share consistent IDs. Verify actual brand logo and profile accuracy.
- Compare desktop/mobile screenshots and exercise filters, pagination, account and cart. Confirm admin/custom callback pagination unaffected.
- After authorized deployment: inspect GSC warnings and URL indexing, validate with Rich Results Test and schema validator, monitor CWV and AI visibility. No guarantee of indexing or citations.
## Remaining work
Category landing routes, content, image metadata, actual WAF/bot access, live crawl, CWV and detailed GSC warning diagnosis require further evidence/testing. No new landing pages introduced.
