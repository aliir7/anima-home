# Anima Home — Signature Edition

**Version 2.0.0** · Persian RTL corporate website, interior-design portfolio and e-commerce application.

Live website: [anima-home.ir](https://anima-home.ir)  
Release history: [CHANGELOG.md](CHANGELOG.md)

Anima Home combines a branded public website with project and material showcases, a product catalog, customer accounts and an administrative workspace.

## Product features

### Public website
- Responsive, mobile-first RTL layout with an app-style bottom navigation.
- Olive, wood and cream brand palette; semantic light/dark theme tokens; local Dastkhat FaNum typography.
- Editorial homepage, project galleries and image lightbox, material catalog and informational pages.
- Metadata, canonical URLs, project structured data, crawlable pagination and sitemap.

### Commerce and accounts
- Product catalog, variants, stock and pricing, shopping cart, coupons, checkout and order history.
- Email/password and phone OTP authentication with native SMS autofill where supported.
- Customer account pages, branded loading, error and not-found states, and Sonner notifications.

### Administration
- Thirteen management routes covering dashboard, projects, materials, products, categories, orders, users, coupons, settings and tools.
- Sales trend chart, payment distribution for recent orders, recent projects and live Persian calendar clock (Tehran time).
- Responsive RTL sidebar, searchable navigation, tables, forms and mobile-friendly dialogs.
- Existing server-side authorization and business workflows retained; tools section remains a placeholder.

## Technology

| Layer | Technologies |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| UI | Tailwind CSS 4, shadcn/ui, Radix UI, Lucide, Sonner |
| Forms and charts | React Hook Form, Zod, Recharts |
| Data | PostgreSQL, Drizzle ORM |
| Auth | Better Auth, email/password and SMS OTP |
| Storage | S3-compatible object storage |

## Architecture

```text
app/
├── (auth)/                  # Authentication
├── (root)/                  # Public website, shop and customer account
├── admin/                   # Management routes and scoped admin styles
├── api/                     # Authentication and storage route handlers
├── fonts/                   # Local typography
├── globals.css              # Shared design tokens and global styles
├── loading.tsx              # Brand loading state
├── not-found.tsx            # Branded 404
├── error.tsx                # Error recovery
└── global-error.tsx         # Root-layout error fallback

components/
├── ui/                      # Shared UI primitives and Toaster
└── shared/                  # Feature components, including Admin
db/
├── queries/                 # Database reads
└── schema/                  # Drizzle schemas
hooks/                       # Shared client hooks
lib/
├── actions/                 # Server Actions
├── auth/                    # Authorization helpers
├── constants/               # Shared configuration and routes
├── services/                # Service integrations
├── utils/                   # Shared utilities
└── validations/             # Validation schemas
public/                      # Static assets
```

## Local development

Use a Node.js version compatible with the project's installed Next.js version. Configure the local environment using the application's existing database, authentication, SMS, email, storage and payment settings. Environment files are intentionally excluded from Git; never commit secrets.

With the existing local environment configured:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Before deployment:

```bash
npx tsc --noEmit
npm run build
npm run start
```

The production server requires the configured services. Do not run schema-changing or seed commands against production solely to deploy the 2.0.0 redesign.

## Security and deployment

The application retains server-side authorization, protected routes, validation, storage restrictions and configured security headers. Release 2.0.0 does not introduce database schema changes or migrations. The existing site-settings read is deferred to request time to avoid connecting to the database during prerendering.

Review the changelog and complete regression testing before publishing. Browser and production checks must be verified in the target environment; release documentation is not a certification of security or build success.

## Release workflow

1. Complete type checking, production build and functional regression tests.
2. Review and merge the release pull request into `main`.
3. Tag the merged commit `v2.0.0` and publish a GitHub Release using the changelog.
4. Verify the deployed website and management workflows.

Built with Next.js, TypeScript and PostgreSQL.
