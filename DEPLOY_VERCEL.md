# Serverless Scale Deployment Guide (Vercel + PostgreSQL)

CardHub Studio **v1.0** keeps **SQLite** ([`prisma/schema.prisma`](prisma/schema.prisma)) for zero-config local development, and ships a dedicated **PostgreSQL** schema ([`prisma/schema.postgresql.prisma`](prisma/schema.postgresql.prisma)) plus [`vercel.json`](vercel.json) for serverless scale on **Vercel**.

## Step 1 — Create a Free PostgreSQL Database
Choose either **Neon** (recommended) or **Supabase**:
- **Neon**: Create a project at https://neon.tech → copy the **Connection string** (`postgresql://...sslmode=require`).
- **Supabase**: Create a project at https://supabase.com → Project Settings → Database → copy the **URI** connection string. *(If using the transaction pooler port `6543`, append `?pgbouncer=true&connection_limit=1`.)*

## Step 2 — Push CardHub to GitHub
```bash
git init
git add .
git commit -m "CardHub Studio v1.0 public launch"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Step 3 — Push Schema & Seed the 12 Templates Once
Stop any local `next dev` / `next start` server first (so Windows doesn't lock the Prisma engine DLL), then run this with your **production** Postgres `DATABASE_URL`:
```powershell
# Windows PowerShell
$env:DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require"
pnpm run db:generate:pg
pnpm run db:push:pg
pnpm run db:seed
Remove-Item Env:DATABASE_URL
pnpm run db:generate   # Switch Prisma client back to local SQLite
```
*(Or in macOS/Linux bash: `DATABASE_URL="postgresql://..." pnpm run db:generate:pg && DATABASE_URL="postgresql://..." pnpm run db:push:pg && DATABASE_URL="postgresql://..." pnpm run db:seed && pnpm run db:generate`.)*

## Step 4 — Deploy to Vercel
1. Go to https://vercel.com/new and import your GitHub repository.
2. Vercel automatically reads [`vercel.json`](vercel.json) and uses `pnpm run build:vercel` (generates the PostgreSQL Prisma client + builds Next.js).
3. Under **Environment Variables**, add:
   - `DATABASE_URL` = your Neon / Supabase PostgreSQL connection string
   - `SESSION_SECRET` = a random 64-character secret (generate via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `COOKIE_SECURE` = `1`
   - `NEXT_PUBLIC_SITE_URL` = `https://yourdomain.com` (or your `https://<project>.vercel.app` URL)
4. Click **Deploy**.

## Step 5 — Verify Live Health & Custom Domain
1. Open `https://<your-domain>/api/health` — confirm:
   ```json
   { "status": "ok", "version": "1.0.0", "launch": "public-free", "db": "connected", "templates": 12 }
   ```
2. Open `/`, `/studio`, `/showcase`, `/auth/login`, `/api/auth/demo`, and `/robots.txt` + `/sitemap.xml`.
3. In Vercel → **Settings → Domains**, attach your custom domain (HTTPS is provisioned automatically).

## Scaling Notes
- **Database Connections**: `src/lib/prisma.ts` reuses a global `PrismaClient` instance across warm serverless invocations.
- **Global Rate Limiting**: `src/lib/rate-limit.ts` uses an in-memory sliding window per warm instance. When traffic scales across many concurrent regions, swap its store for **Upstash Redis** (`@upstash/ratelimit`).
- **Paid Memberships Later**: When moving beyond the v1.0 Free Public Launch, add billing webhook fields (`billingCustomerId`, `billingSubscriptionId`, `billingStatus`, `currentPeriodEnd`) to `Workspace` in both schemas, lock `plan_tier` out of `PATCH /api/workspace`, and connect **Razorpay** (India/UPI + global) or **Stripe / Paddle**.
