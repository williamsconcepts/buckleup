# Buckle Up Academy — Full LMS & Course Content Platform

Buckle Up Academy is a production-grade Learning Management System (LMS) and complete curriculum repository designed for practical, mobile-first, low-bandwidth learning.

## Platform Highlights

- **Two Catalog Tracks**:
  - **Soft Skills (8 courses)**: Free, self-paced, 1–2 weeks with instant enrollment and 1-page PDF summaries.
  - **Hard Skills (10 courses)**: Paid per level in NGN (integer kobo via Paystack), 12 weeks (`BEGINNER` Weeks 1–6, `INTERMEDIATE` Weeks 7–12; `ADVANCED` reserved in schema for future use).
- **Three Roles**: `STUDENT`, `INSTRUCTOR`, `ADMIN` with deny-by-default server-side RBAC, Argon2id password hashing, and mandatory TOTP 2FA for Admins & Instructors.
- **Editable Course-Level Pricing**: Assigned instructors can edit prices within Admin-set min/max NGN guardrails, with `PriceHistory`, optional Admin approval queue, promo `Discount` codes, and immutable pricing snapshots for existing students.
- **Complete Course Content (`/content`)**:
  - 10 Hard-Skill 12-week curricula (`course.json` + `curriculum.md`)
  - 8 Soft-Skill 1–2 week curricula (`course.json` + `curriculum.md`)
  - Programmatic material generator creating **128 branded PDFs** and **120 PowerPoint decks** (`scripts/generate-materials/`)

## Quick Start

```bash
npm install
cp .env.example .env
npm run db:generate
npm run dev
```

Open:

- `/` — Landing page
- `/catalog` — Public course catalog (Soft & Hard Skills)
- `/design-system` — Buckle Up brand tokens & UI library
- `/dashboard` — Student learning portal
- `/learn/javascript` — Interactive week-by-week player & auto-graded quiz
- `/instructor/dashboard` & `/instructor/pricing` — Instructor workspace & level pricing
- `/admin/dashboard`, `/admin/courses`, `/admin/pricing` — Admin console, bulk importer & price rules
- `/verify/BUA-2026-SAMPLE` — Public certificate verification

## Content & Material Scripts

```bash
# Regenerate all 18 validated course.json & curriculum.md files
npx tsx scripts/build-curricula.ts

# Bulk-import all 18 courses into PostgreSQL
npx tsx scripts/import-curriculum.ts

# Generate all 128 PDF guides + 120 PPTX slide decks (add --upload-r2 to upload & attach in DB)
npx tsx scripts/generate-materials/index.ts
```

## Quality, Security & Tests

```bash
npm run typecheck       # TypeScript strict mode
npm run lint            # ESLint
npm run test:coverage   # Vitest unit + pentest regression suite (>=85% coverage gate)
npm run test:e2e        # Playwright E2E
npm run build           # Next.js production build
```

See [docs/SECURITY.md](docs/SECURITY.md), [docs/PENTEST_REPORT.md](docs/PENTEST_REPORT.md), and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
