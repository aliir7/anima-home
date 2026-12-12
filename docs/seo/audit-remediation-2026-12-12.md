# OpenSEO audit remediation — 2026-12-12

Base: feat/semantic-seo-geo (not yet merged at branch creation). Merge/test semantic changes first, then this stacked branch feat/image-seo-performance; do not merge/deploy automatically.

## Evidence
OpenSEO audit 536e4a0f-ca22-4d73-b076-bcf5e39b488c: 50 crawled pages, 50 HTTP 200, 17 warnings (14 thin-content, 2 duplicate descriptions, 1 page limit), 28 info (24 short descriptions, 2 long titles, 2 heading skips); 27 additional URLs not crawled. 20 lab Lighthouse runs; mobile LCP homepage 3.35s, projects 3.88s, materials 4.12s, shelf 5.17s. No field INP; these are not ranking guarantees. Source: https://app.openseo.so/p/401a493e-5241-4929-b957-f5a0b9807f6d/audit?auditId=536e4a0f-ca22-4d73-b076-bcf5e39b488c

## Implemented
- Responsive Next Image optimization for eligible public JPEG/PNG/WebP/AVIF storage assets with original-source fallback on optimizer error. Preserve original full-size zoom and object-fit/aspect ratio; image quality 80 for displayed project/material/product previews. First list card and gallery lead get high priority; other images lazy. Existing AVIF/WebP config retained. Minimum optimizer cache TTL 86400 seconds; avoid stale originals by using new object keys for replacement images. No S3/CDN header or object change. Cold optimization latency and hosting support must be verified.
- Dynamic import of gallery zoom library when selected; no claim that the homepage shared unused JS chunk or render-blocking CSS has been eliminated. Homepage hero already uses responsive image props and eager high priority; preserve art direction. No forced caching of authenticated pages or changes to auth/cart cookies.
- Extend Next's documented htmlLimitedBots policy (preserving upstream list) to AI and audit/headless crawlers. Normal browser streaming unchanged. This is a compatibility mitigation, not a confirmed resolution of the Lighthouse metadata discrepancy (Chrome-Lighthouse was already in the default list). Verify head/full HTML and crawler headers after deployment; review regex on framework upgrade.
- Editorial override and its unit test removed at owner request. Database title and description are the sole source of project content; the 27 proposed revisions are not deployed or applied. Owner will edit via admin. No schema change. Duplicate descriptions and long titles remain editorial tasks.
- FAQ accordion h2 via optional headingLevel prop, Shop notice h2; footer accessible name includes both visible brand labels and credit link has underline. No layout redesign; underline is a small visible accessibility change.
- Absolute OG titles for project details, collection metadata and homepage; branded Twitter title for project detail.

## Infrastructure review
The owner reports Chabokan PaaS with 0.75 CPU cores, 2 GB RAM, 5 GB disk. The runtime optimizer changes remain on this unmerged branch pending CDN capability verification and architecture selection. Do not deploy the image changes yet. Chabokan documents cache controls and acceleration, but exact support for resizing/format conversion and external storage origins must be confirmed. Never force-cache personalized HTML, auth, cart, payment or RSC responses. See https://docs.chabokan.net/features/domains/caching/ and https://docs.chabokan.net/features/domains/boost/ and https://nextjs.org/docs/app/guides/cdn-caching .

## Validation gates
1. npm ci if needed; npx tsx --test tests/seo/*.test.ts (or list files explicitly on shells without glob expansion); npx tsc --noEmit; npm run build; npm run start.
2. Open homepage, projects, category landing pages, materials, shop and project detail on mobile and desktop. Inspect network: optimized /_next/image responses 200, realistic srcset/sizes, Accept negotiation, correct cache headers, fallback if optimizer fails. Check cold and warm cache, zoom/pinch and navigation, light/dark, product and material links, auth/cart.
3. Inspect raw HTML head and complete response under browser, Chrome-Lighthouse, Googlebot, OAI-SearchBot and OpenSEO-Audit user agents. Compare title, meta description, canonical, robots and JSON-LD with prior behavior. Confirm real crawler access (robots alone insufficient).
4. Review the two Baavan projects and other audited descriptions via admin; verify factual differences before editing. No hardcoded override remains.
5. Check FAQ keyboard/accordion behavior, h1/h2 hierarchy, footer links and accessible name. Re-run Lighthouse on same 10 URLs with comparable settings; compare LCP, performance and CLS, record cold/warm runs; use field CWV separately.
6. Remaining: 27 unaudited URLs, actual Object Storage cache headers and optimizer cost, root shared JS/CSS profiling, field INP, photo-specific alt and factual content gaps. No local full build or real DB runtime check performed by agent; no confirmed improvement numbers before retest.

Sources: https://nextjs.org/docs/app/api-reference/components/image ; https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots ; https://developers.google.com/search/docs/appearance/snippet ; https://developers.google.com/search/docs/appearance/title-link
