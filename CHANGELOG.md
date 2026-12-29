# Changelog

Notable changes to Anima Home are documented here. This application uses product release versions; 2.0.0 marks a major redesign of the user experience, rather than a declared breaking public API change.

## [2.1.0] — release pending

### Added
- Reversible project and product trash, verified object storage cleanup with retries, and order history protection.
- Optional per-project metadata and gallery cover selection with existing defaults preserved.
- Regression tests for SEO, accessibility markup, bundle size, cart ownership, database patches and storage failure handling.

### Changed
- Reduced public-page client work and redundant database reads, improved homepage accessibility and critical image loading, and isolated guest and account carts.
- Corrected social metadata branding and heading hierarchy.

### Deployment
- Keep the SQL patches in `db/patches/` and apply them in order to the target database after a verified backup and before starting this version. See the accompanying README.
- Keep regression tests in version control. No new runtime or development dependencies are required for the release; the optional in-memory integration fixture is installed outside the project.
- Confirm the Arvan storage credentials and bucket match the target environment. Verify deployment and Lighthouse results before tagging this release.
- This version remains pending until explicitly merged to main and deployed.

## [2.0.0] — Signature Edition (release pending)

Compared with version 1.7.5.

### Added
- Original Anima Home brand symbol, local Dastkhat FaNum variable typography and shared semantic light/dark design tokens.
- App-style mobile bottom navigation and editorial homepage expertise section.
- Shared page headings, collection layouts and empty states.
- Project gallery lightbox with zoom and keyboard navigation.
- Project and information-page SEO utilities, canonical URLs, structured data and pagination metadata.
- Shared authentication layout and native WebOTP support on compatible browsers; the SMS template must match the website origin.
- Signature Breathing brand loader, custom SVG 404, reusable error recovery and root-level global error boundary.
- Administrative dashboard with sales area chart, recent-order payment donut chart, five recent projects and a live Tehran-time Persian calendar clock.
- Mobile sidebar dismissal on navigation, explicit close control and responsive account dropdown.

### Changed
- Redesigned homepage, header, footer, project listings/details, materials, shop and product cards, cart, account and order feedback pages.
- Redesigned about, contact, FAQ, privacy and terms layouts while retaining existing legal content.
- Updated sign-in, sign-up, password recovery and password reset interfaces.
- Restyled Sonner notifications with semantic status icons, theme-aware surfaces, accessible dismissal and mobile navigation clearance; removed the independent progress indicator.
- Redesigned thirteen administration routes and their associated forms, tables, dialogs and navigation.
- Standardized responsive sizing, RTL alignment, typography, focus states, touch targets and reduced-motion behavior.
- Centralized public navigation routes and reusable design components.

### Fixed
- Improved desktop and tablet header alignment, mobile route highlighting, pagination links, card spacing and project gallery usability.
- Corrected legal-page related links and prioritized the about-page LCP image.
- Preserved existing cart calculations while refining quantity, coupon and summary controls.
- Corrected RTL password-recovery alignment, toast icon centering and the layout marker used for notification clearance.
- Improved collapsed admin navigation, menu placement and mobile route dismissal.
- Hid the admin sidebar scrollbar without removing scrolling.
- Set Turbopack root explicitly and defer existing site-settings database reads until request time.

### Compatibility and operational notes
- No database schema, migration, API route or dependency changes in the redesign branch.
- Existing authentication, authorization, pricing and order-management workflows are retained by design; verify them through regression testing.
- Recent-projects dashboard reuses an existing query. The payment donut represents recent orders, not all orders.
- The live dashboard clock uses Asia/Tehran and updates in the client.
- WebOTP support depends on browser capabilities, HTTPS and the actual SMS provider template.
- A production build, complete regression tests and deployment verification are release gates. The release tag is intentionally not created before merging into main.

[2.0.0]: https://github.com/aliir7/anima-home/pull/1
