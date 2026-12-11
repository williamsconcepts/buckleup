# Buckle Up Academy — Deployment Guide (Vercel + Managed PostgreSQL + R2 + Paystack)

## 1. Prerequisites

- **Hosting**: Vercel (Next.js App Router)
- **Database**: Managed PostgreSQL (Neon, Supabase, or AWS RDS with `sslmode=require`)
- **Object Storage**: Cloudflare R2 private bucket (`buckleup-academy-private`)
- **Payments**: Paystack account (NGN) with webhook URL set to `https://<your-domain>/api/webhooks/paystack`
- **Email**: Resend (or SMTP provider)

## 2. Environment Variables

Copy `.env.example` and configure all secrets in Vercel Project Settings -> Environment Variables (never commit `.env`):

- `DATABASE_URL` — Pooled PostgreSQL connection string (`?sslmode=require`)
- `AUTH_SECRET` — `openssl rand -base64 32`
- `NEXTAUTH_URL` — `https://your-domain.com`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (optional)
- `PAYSTACK_SECRET_KEY`, `PAYSTACK_PUBLIC_KEY`, `PAYSTACK_WEBHOOK_SECRET`
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`
- `RESEND_API_KEY`, `EMAIL_FROM`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`

## 3. Initial Production Setup Commands

```bash
# 1. Apply Prisma migrations
npx prisma migrate deploy

# 2. Seed categories, price guardrails, and base course catalog
npm run db:seed

# 3. Bulk-import all 10 hard-skill (12-week) and 8 soft-skill (1-2 week) curricula
npx tsx scripts/import-curriculum.ts

# 4. Generate & upload all 128 PDFs and 120 PPTX decks to Cloudflare R2
npx tsx scripts/generate-materials/index.ts --upload-r2
```

## 4. CI/CD Verification

Every push and PR runs `.github/workflows/ci.yml`:

- `npm run db:validate && npm run db:generate`
- `npm run lint` & `npm run format:check`
- `npm run typecheck`
- `npm run test:coverage` (enforces ≥85% coverage + pentest regression suite)
- `npm run build`
- `npm audit --audit-level=high`
