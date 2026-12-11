import { hash, verify } from "@node-rs/argon2";
import crypto from "crypto";

const COMMON_BREACHED_PASSWORDS = new Set([
  "password123!",
  "qwerty12345!",
  "welcome123!",
  "admin12345!",
  "letmein123!",
  "1234567890a!",
  "buckleup123!",
]);

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Enforce OWASP ASVS L2 password strength requirements.
 */
export function validatePasswordStrength(password: string): PasswordValidationResult {
  const errors: string[] = [];

  if (password.length < 10) {
    errors.push("Password must be at least 10 characters long.");
  }
  if (password.length > 128) {
    errors.push("Password must be at most 128 characters long.");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must include at least one uppercase letter.");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must include at least one lowercase letter.");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must include at least one number.");
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Password must include at least one special character.");
  }
  if (COMMON_BREACHED_PASSWORDS.has(password.toLowerCase())) {
    errors.push("This password has appeared in known data breaches. Choose a unique password.");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Hash a password with Argon2id (OWASP recommended parameters).
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  return hash(plainPassword, {
    algorithm: 2, // Argon2id
    memoryCost: 19456, // 19 MiB
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(hashStr: string, plainPassword: string): Promise<boolean> {
  try {
    return await verify(hashStr, plainPassword);
  } catch {
    return false;
  }
}

export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MINUTES = 15;

export function isAccountLocked(lockedUntil: Date | null | undefined, now = new Date()): boolean {
  if (!lockedUntil) {
    return false;
  }
  return lockedUntil.getTime() > now.getTime();
}

export function getNextLockoutState(
  currentFailedAttempts: number,
  now = new Date()
): { failedLoginAttempts: number; lockedUntil: Date | null } {
  const nextAttempts = currentFailedAttempts + 1;
  if (nextAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
    return {
      failedLoginAttempts: nextAttempts,
      lockedUntil: new Date(now.getTime() + LOCKOUT_DURATION_MINUTES * 60 * 1000),
    };
  }
  return { failedLoginAttempts: nextAttempts, lockedUntil: null };
}

/**
 * Generate a cryptographically secure single-use token and its SHA-256 digest for DB storage.
 */
export function generateSecureToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
