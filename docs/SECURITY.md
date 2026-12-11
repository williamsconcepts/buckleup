# Buckle Up Academy — Security Architecture & STRIDE Threat Model

This document details the defence-in-depth controls implemented in Buckle Up Academy aligned with **OWASP Top 10**, **OWASP ASVS Level 2**, and the **Nigeria Data Protection Regulation (NDPR)**.

---

## 1. Security Controls Matrix

| Domain                          | Implemented Control                                                                                                                                                                                                | Location                                                                                             |
| :------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Password Hashing**            | Argon2id (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`) + 10-char complexity + breached-password denylist                                                                                                  | `src/lib/auth/password.ts`                                                                           |
| **Two-Factor Auth**             | TOTP (RFC 6238) mandatory for `ADMIN` and `INSTRUCTOR`, optional for `STUDENT`                                                                                                                                     | `src/lib/auth/totp.ts`, `src/lib/auth/auth.ts`                                                       |
| **Session & Lockout**           | Short-lived 8h sessions with 30m rotation; 5-attempt lockout for 15 minutes; single-use SHA-256 hashed verification/reset tokens                                                                                   | `src/lib/auth/auth.ts`, `src/lib/auth/password.ts`                                                   |
| **Authorization (RBAC & IDOR)** | Deny-by-default route matrix (`canAccessRoute`), server-side `requireServerRole()`, `assertOwnershipOrAdmin()`, instructor-student scoping                                                                         | `src/lib/auth/rbac.ts`, `src/lib/auth/session.ts`                                                    |
| **Input & Output**              | Strict Zod schemas on all API routes; Prisma parameterized queries only (zero raw SQL); `sanitize-html` rich-text sanitization; open-redirect guard                                                                | `src/lib/security/rate-limit.ts`, `src/services/*`                                                   |
| **HTTP Headers & CSP**          | Per-request cryptographic nonce CSP, HSTS (`max-age=63072000`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`                                                | `src/middleware.ts`                                                                                  |
| **Payments & Pricing**          | Integer kobo (`NGN`) only; server-side DB price lookup at checkout; constant-time HMAC-SHA512 Paystack webhook verification; unique `reference` idempotency; amount/currency mismatch rejection + `AuditLog` alert | `src/lib/payments/paystack.ts`, `src/services/payment.service.ts`, `src/services/pricing.service.ts` |
| **Files & Storage**             | Magic-byte signature validation (`%PDF`, `PK`, PNG, JPEG), size caps, non-guessable random keys, malware-scan hook, private Cloudflare R2 bucket with 5-minute signed URLs                                         | `src/lib/storage/r2.ts`, `src/lib/security/rate-limit.ts`                                            |
| **Abuse Prevention**            | Sliding-window rate limiting on auth, password reset, payment, and upload endpoints; Cloudflare Turnstile verification hook                                                                                        | `src/lib/security/rate-limit.ts`                                                                     |
| **Audit & Alerting**            | Immutable `AuditLog` table with CSV formula-injection-safe export and high-risk security alert logging                                                                                                             | `src/lib/security/audit.ts`, `src/app/api/admin/audit-logs/export/route.ts`                          |

---

## 2. STRIDE Threat Model (Core Flows)

| Flow                  | Spoofing                                                 | Tampering                                                        | Repudiation                            | Information Disclosure                                         | Denial of Service                           | Elevation of Privilege                                                 |
| :-------------------- | :------------------------------------------------------- | :--------------------------------------------------------------- | :------------------------------------- | :------------------------------------------------------------- | :------------------------------------------ | :--------------------------------------------------------------------- |
| **Register**          | Bot signups mitigated via Turnstile + email verification | Mass-assignment of `role: ADMIN` blocked by hardcoding `STUDENT` | `USER_REGISTERED` logged with IP       | No password hash returned in API responses                     | Rate limit (`10 / 15m` per IP)              | Public route can only create `STUDENT`                                 |
| **Login**             | Argon2id + mandatory TOTP for Admin/Instructor           | HttpOnly, SameSite cookies + Auth.js JWT signing                 | Lockout events logged to `AuditLog`    | Generic error message prevents user enumeration                | 5-attempt lockout + rate limit              | Role loaded strictly from DB on login                                  |
| **Pay (Paystack)**    | HMAC-SHA512 webhook signature check                      | Server-side DB price lookup + verified amount/currency match     | `Payment.providerPayload` + `AuditLog` | Paystack secret keys env-only, never sent to client            | Idempotent `reference` + payment rate limit | Access granted ONLY after verified `SUCCESS`                           |
| **Submit Assignment** | Session-bound `studentId`                                | Magic-byte check + sanitized text + no overwrite after `GRADED`  | `submittedAt` & `gradedAt` timestamps  | Private R2 signed URLs; IDOR ownership checks                  | Upload size caps & rate limit               | Students blocked from grading; instructors scoped to assigned students |
| **Issue Certificate** | Unique unguessable `BUA-YYYY-HEX` code                   | Server-side eligibility check across weeks/assignments/capstone  | `issuedAt` & revocation audit fields   | Public verify exposes only graduate name, course, and validity | Stateless PDF generation                    | Only system/admin can issue or revoke                                  |

---

## 3. NDPR (Nigeria Data Protection Regulation) Compliance & Retention

- **Data Minimization**: Collects only email, name, optional phone, and learning progress—no unnecessary government IDs or raw card numbers (cards handled solely by PCI-DSS compliant Paystack).
- **Retention**: Soft-deleted accounts retain anonymized financial/certificate records for statutory accounting (7 years) while personal profile fields are purged upon verified deletion request.
- **Backups & Restore**: Enable daily automated PostgreSQL point-in-time recovery (PITR) on your managed Postgres host (Neon / Supabase / RDS) and run quarterly restore drills to a staging database.
