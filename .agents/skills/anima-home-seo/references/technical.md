# Technical SEO

- Inspect package.json, app routes, layouts, metadata, sitemap, robots, middleware/proxy, data fetching and deployed responses; verify actual paths rather than assuming.
- Check HTTP status, redirects, canonical consistency, indexability, robots directives and rendered HTML; robots.txt is not an access-control mechanism. Prevent preview indexing without blocking production.
- Prefer Next.js Metadata API and generateMetadata where appropriate. Ensure unique titles/descriptions, absolute canonical URLs based on verified production origin, consistent Open Graph and social images. Do not duplicate brand suffix through title templates.
- Sitemap includes only canonical indexable 200 URLs; use real modification dates, not build time. Check category, pagination, filter and duplicate URL policies; don't blanket noindex valuable category pages.
- Ensure crawlable links, descriptive anchors, semantic landmarks, meaningful H1 and heading hierarchy; verify Persian lang and RTL.
- JSON-LD must reflect visible, verified content. Consider Organization, BreadcrumbList and appropriate project CreativeWork types; no invented ratings, Product/FAQ misuse or rich-result guarantees. Safely serialize JSON-LD; validate syntax and eligibility separately.
- Check mobile layout and accessibility; optimize next/image sizes, dimensions, appropriate formats, hero loading and font strategy; don't lazy-load critical LCP image indiscriminately.
- Use field CWV at p75 where available: LCP <=2.5s, INP <=200ms, CLS <=0.1. Distinguish lab measurements from field data.
- Validate build/typecheck/lint according to available scripts and installed versions; inspect package scripts before running. Check rendered HTML, canonical/status, sitemap, robots, schema and mobile layout. Never run seed/db:push/db:migrate as SEO validation.
- Sources: https://developers.google.com/search/docs ; https://nextjs.org/docs/app/getting-started/metadata-and-og-images ; https://web.dev/articles/vitals ; https://schema.org/
