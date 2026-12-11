import { describe, expect, it, beforeEach } from "vitest";
import * as OTPAuth from "otpauth";
import {
  generateSecureToken,
  getNextLockoutState,
  hashPassword,
  hashToken,
  isAccountLocked,
  MAX_FAILED_LOGIN_ATTEMPTS,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/auth/password";
import { generateTotpSetup, requiresTwoFactor, verifyTotpCode } from "@/lib/auth/totp";
import {
  assertAuthenticated,
  assertOwnershipOrAdmin,
  assertRole,
  AuthorizationError,
  canAccessRoute,
  getDashboardPathForRole,
  isPublicPath,
} from "@/lib/auth/rbac";
import {
  checkRateLimit,
  getSafeRedirectPath,
  isTrustedOrigin,
  resetRateLimits,
  sanitizeRichText,
  validateFileMagicBytes,
} from "@/lib/security/rate-limit";
import { isHighRiskAuditAction } from "@/lib/security/audit";
import { buildSafeStorageKey, scanBufferForMalware } from "@/lib/storage/r2";

describe("Argon2id passwords & lockout", () => {
  it("hashes and verifies passwords with Argon2id", async () => {
    const hashed = await hashPassword("Str0ng!BuckleUp2026");
    expect(hashed).toContain("$argon2id$");
    expect(await verifyPassword(hashed, "Str0ng!BuckleUp2026")).toBe(true);
    expect(await verifyPassword(hashed, "WrongPassword!1")).toBe(false);
    expect(await verifyPassword("malformed-hash", "anything")).toBe(false);
  });

  it("enforces strong password policy and rejects breached passwords", () => {
    expect(validatePasswordStrength("short").valid).toBe(false);
    expect(validatePasswordStrength("alllowercase1!").valid).toBe(false);
    expect(validatePasswordStrength("ALLUPPERCASE1!").valid).toBe(false);
    expect(validatePasswordStrength("NoNumbersHere!").valid).toBe(false);
    expect(validatePasswordStrength("NoSymbols12345").valid).toBe(false);
    expect(validatePasswordStrength("Password123!").valid).toBe(false); // breached denylist
    expect(validatePasswordStrength("Lagos#Learn2026!").valid).toBe(true);
  });

  it("locks account after MAX_FAILED_LOGIN_ATTEMPTS", () => {
    const now = new Date("2026-10-01T10:00:00Z");
    const step1 = getNextLockoutState(0, now);
    expect(step1.failedLoginAttempts).toBe(1);
    expect(step1.lockedUntil).toBeNull();

    const stepLock = getNextLockoutState(MAX_FAILED_LOGIN_ATTEMPTS - 1, now);
    expect(stepLock.lockedUntil).not.toBeNull();
    expect(isAccountLocked(stepLock.lockedUntil, now)).toBe(true);
    expect(isAccountLocked(null, now)).toBe(false);
  });

  it("generates and hashes single-use secure tokens deterministically", () => {
    const { rawToken, tokenHash } = generateSecureToken();
    expect(rawToken).toHaveLength(64);
    expect(hashToken(rawToken)).toBe(tokenHash);
  });
});

describe("TOTP Two-Factor Authentication", () => {
  it("requires 2FA for ADMIN and INSTRUCTOR but keeps it optional for STUDENT", () => {
    expect(requiresTwoFactor("ADMIN")).toBe(true);
    expect(requiresTwoFactor("INSTRUCTOR")).toBe(true);
    expect(requiresTwoFactor("STUDENT")).toBe(false);
  });

  it("generates TOTP secret and validates current 6-digit code", () => {
    const setup = generateTotpSetup("admin@buckleupacademy.org");
    expect(setup.uri).toContain("otpauth://totp/");

    const totp = new OTPAuth.TOTP({
      issuer: "Buckle Up Academy",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(setup.secret),
    });
    const now = Date.now();
    const validCode = totp.generate({ timestamp: now });

    expect(verifyTotpCode(setup.secret, validCode, now)).toBe(true);
    expect(verifyTotpCode(setup.secret, "000000", now)).toBe(false);
    expect(verifyTotpCode(setup.secret, "abc", now)).toBe(false);
  });
});

describe("Deny-by-default RBAC & IDOR guards", () => {
  it("enforces public vs role-scoped routes", () => {
    expect(isPublicPath("/")).toBe(true);
    expect(isPublicPath("/catalog/javascript")).toBe(true);
    expect(isPublicPath("/admin/dashboard")).toBe(false);

    expect(canAccessRoute("/catalog", null)).toBe(true);
    expect(canAccessRoute("/dashboard", null)).toBe(false);
    expect(canAccessRoute("/dashboard", "STUDENT")).toBe(true);
    expect(canAccessRoute("/instructor/pricing", "STUDENT")).toBe(false);
    expect(canAccessRoute("/instructor/pricing", "INSTRUCTOR")).toBe(true);
    expect(canAccessRoute("/admin/pricing", "INSTRUCTOR")).toBe(false);
    expect(canAccessRoute("/admin/pricing", "ADMIN")).toBe(true);
    expect(canAccessRoute("/unknown-secret-route", "ADMIN")).toBe(false);
  });

  it("maps roles to dashboards and throws AuthorizationError on unauthorized access", () => {
    expect(getDashboardPathForRole("STUDENT")).toBe("/dashboard");
    expect(getDashboardPathForRole("INSTRUCTOR")).toBe("/instructor/dashboard");
    expect(getDashboardPathForRole("ADMIN")).toBe("/admin/dashboard");

    expect(() => assertAuthenticated(null)).toThrow(AuthorizationError);
    const student = {
      id: "u1",
      email: "s@b.org",
      role: "STUDENT" as const,
      twoFactorEnabled: false,
    };
    const admin = { id: "a1", email: "a@b.org", role: "ADMIN" as const, twoFactorEnabled: true };

    expect(() => assertRole(student, ["ADMIN"])).toThrow(AuthorizationError);
    expect(assertRole(admin, ["ADMIN"]).id).toBe("a1");

    expect(assertOwnershipOrAdmin(student, "u1").id).toBe("u1");
    expect(() => assertOwnershipOrAdmin(student, "u2")).toThrow(AuthorizationError);
    expect(assertOwnershipOrAdmin(admin, "u2").id).toBe("a1");
  });
});

describe("Security utilities: rate limit, CSRF, open redirect, XSS, magic bytes & malware hook", () => {
  beforeEach(() => resetRateLimits());

  it("enforces sliding-window rate limits", () => {
    const cfg = { windowMs: 60_000, maxRequests: 2 };
    expect(checkRateLimit("ip:1", cfg, 1000).allowed).toBe(true);
    expect(checkRateLimit("ip:1", cfg, 2000).allowed).toBe(true);
    const blocked = checkRateLimit("ip:1", cfg, 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("blocks XSS, open redirects, and untrusted CSRF origins", () => {
    const clean = sanitizeRichText(
      '<p>Hello</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>'
    );
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Hello</p>");

    expect(getSafeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(getSafeRedirectPath("https://evil.com")).toBe("/dashboard");
    expect(getSafeRedirectPath("//evil.com/phish")).toBe("/dashboard");
    expect(getSafeRedirectPath(null, "/catalog")).toBe("/catalog");

    expect(isTrustedOrigin("https://buckleupacademy.org", "buckleupacademy.org")).toBe(true);
    expect(isTrustedOrigin("https://evil.com", "buckleupacademy.org")).toBe(false);
    expect(isTrustedOrigin(null, "buckleupacademy.org")).toBe(false);
    expect(isHighRiskAuditAction("PAYMENT_AMOUNT_MISMATCH")).toBe(true);
  });

  it("validates file magic bytes, generates safe R2 keys, and catches EICAR malware signature", async () => {
    const validPdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const fakePdf = new Uint8Array([0x3c, 0x73, 0x63, 0x72, 0x69, 0x70, 0x74]); // "<script"

    expect(validateFileMagicBytes(validPdf, "pdf").valid).toBe(true);
    expect(validateFileMagicBytes(fakePdf, "pdf").valid).toBe(false);
    expect(validateFileMagicBytes(new Uint8Array(), "pdf").valid).toBe(false);

    const key = buildSafeStorageKey("submissions", "PDF");
    expect(key).toMatch(/^submissions\/\d{4}-\d{2}-\d{2}\/[a-f0-9]{32}\.pdf$/);

    const cleanScan = await scanBufferForMalware(validPdf);
    expect(cleanScan.clean).toBe(true);

    const eicarBytes = new TextEncoder().encode(
      "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*"
    );
    const infectedScan = await scanBufferForMalware(eicarBytes);
    expect(infectedScan.clean).toBe(false);
  });
});
