# CardHub Studio v1.0

An interactive, Canva-inspired multi-page **3D card & invitation atelier** built on **Next.js App Router, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Fabric.js, and Prisma/SQLite**.

> **v1.0 Free Public Launch** — All studio tools, Brand Kits, templates, 2× print exports, and 3D public share links are unlocked free for public launch.

## Public & Workspace Routes

### Public Architectural Website
- `/` — Flagship hero with live event-name stamper, sculpted 3D flip card, 3-step workflow, occasion tabs, site directory, and closing CTA
- `/studio` — Interactive 2D/3D Studio Engine showcase, finish/pose inspector, and Palette Lab
- `/occasions` — Curated editorial collections for Weddings, Birthdays, VIP & Business, and Evening Galas
- `/showcase` — Searchable/filterable public template gallery with interactive 3D flip preview modal
- `/pricing` — v1.0 launch plans, specification comparison matrix, and FAQ
- `/about` — Atelier philosophy, brand mark, color tokens, and typography specs

### Auth & Canva-Style SaaS Workspace
- `/auth/login`, `/auth/register`, `/api/auth/*` — Rate-limited session authentication (`bcryptjs` + HMAC-hashed DB sessions), interactive flip preview showcase, Caps Lock hint, password toggle, and 1-click Live Demo
- `/dashboard` — Full-width Canva-style creative hub with hidden-by-default slide-over drawer, explicit `Home` button, instant search banner, proportional format launchers, recent designs, and `"Templates for you"` strip
- `/templates`, `/brand-kit`, `/shares`, `/settings`, `/editor`, `/share/[token]`

### Launch & Operations
- `GET /api/health` — Live DB connectivity and version (`1.0.0`) healthcheck
- `/robots.txt` & `/sitemap.xml` — Generated via Next.js App Router metadata routes
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) configured in `next.config.ts`

## Local Commands

```bash
pnpm install                          # Install dependencies
pnpm run db:push                      # Push Prisma schema to prisma/cardhub.db
pnpm run db:seed                      # Seed 12 curated starter templates + demo workspace
node scripts/generate-brand-icons.mjs # Regenerate matching SVG, ICO, and PNG brand icons
pnpm run dev                          # Start dev server (http://localhost:3000)
pnpm run typecheck                    # TypeScript check
pnpm test                             # Run service integration tests
pnpm run build                        # Build production bundle
pnpm start                            # Serve production build
```

## Public Deployment Checklist
1. Set `SESSION_SECRET` to a long random string (`64+` chars).
2. Set `COOKIE_SECURE="1"` on HTTPS domains and `NEXT_PUBLIC_SITE_URL="https://yourdomain.com"`.
3. For **Railway / Render / Fly.io**, mount a persistent volume and point `DATABASE_URL="file:/data/cardhub.db"`.
4. For **Vercel**, switch Prisma datasource provider in `prisma/schema.prisma` to `postgresql` (e.g., Neon or Supabase).
5. Verify `/api/health` returns `{"status":"ok","version":"1.0.0","db":"connected"}`.
