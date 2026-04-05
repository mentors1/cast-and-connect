# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `artifacts/cast-and-connect` (`@workspace/cast-and-connect`)

React + Vite landing page for "Cast & Connect" — a land-based fishing tour company. Single-page static site with:
- Hero section with generated scenic fishing background
- 2 tour package cards (Gear & Go, Family Fishing) with uploaded images
- "Top Fishing Spots in Cairns" section with DB-backed location cards (Cairns Esplanade, Palm Cove)
- About section
- "Become a Junior Guide" section — opportunities for young people (leadership, teamwork, work experience, growth)
- Contact/booking section with email and phone
- Sticky header with smooth scroll navigation (Home, Packages, Spots, About)
- Scroll-triggered animations (Framer Motion)
- Responsive design with mobile menu
- Color scheme: deep navy (#0d2b45), bright blue (#00aaff), earth tones

**Inline Admin Editing:**
- Password-protected admin mode (ADMIN_PASSWORD env var)
- Login via lock icon on homepage or at /admin route
- When logged in: ALL text becomes click-to-edit, images get "Change Photo" overlay, feature/highlight lists are editable
- EditableText / EditableImage / EditableList components in `src/components/inline-admin/`
- Editable elements: hero (heading, subtext, CTA, background), packages (title, description, features, duration, image), spots (name, location, description, highlights, image), about (heading, text, all 4 stats), contact (heading, body text, email, phone, image), footer text, section headings/subtitles
- Admin context provider wraps the app (`AdminProvider`)
- Session-based auth using express-session (SESSION_SECRET env var)
- Image uploads stored in `artifacts/api-server/uploads/`, served at `/api/uploads/`
- All write endpoints (PUT /content, POST/PATCH/DELETE /packages, POST /upload) require admin session

**Admin Dashboard** at /admin:
- Full CRUD for site content and tour packages
- Requires admin login (same password as inline mode)

**Booking Page** at /book:
- Calendar date picker (react-day-picker), closed days and blocked dates disabled dynamically
- Time slots loaded from database (admin-configurable)
- Booking form: name, email, phone, guests, preferred package dropdown, optional message
- Booking summary card showing selections
- Success confirmation page after submission
- Buttons on homepage ("Book Now", "Enquire Now", "Book a Trip Here") navigate to /book
- "Enquire Now" pre-selects the package, "Book a Trip Here" pre-fills the spot name

**Booking Settings** (admin dashboard "Booking Settings" tab):
- Manage available time slots (add/remove)
- Toggle which days of the week are closed (e.g. Sundays)
- Block specific dates (holidays, fully booked days)
- Settings stored in booking_settings database table
- API: GET/PUT /api/booking-settings

- Content is stored in PostgreSQL database and served via API
- Database tables: site_content (29 fields), packages, spots, bookings, booking_settings
- API endpoints: GET/PUT /api/content, GET/POST /api/packages, GET/PATCH/DELETE /api/packages/:id, PUT /api/packages/reorder, GET /api/spots, PATCH/DELETE /api/spots/:id, POST /api/bookings, GET /api/bookings (admin only)
- Auto-seeding: packages and spots tables are seeded with defaults on server startup if empty
- Admin endpoints: POST /api/admin/login, POST /api/admin/logout, GET /api/admin/status, POST /api/upload
- Email notifications: when a booking is submitted, an email is sent to jase@thriveconnectaus.com via Gmail SMTP (nodemailer). Config: GMAIL_USER, GMAIL_APP_PASSWORD, NOTIFY_EMAIL env vars. Email module: `artifacts/api-server/src/lib/email.ts`
- Square payment links: Gear & Go → square.link/u/oqskqvNF, Family Fishing → square.link/u/Dn6Fi4KX

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
