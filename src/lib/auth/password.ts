import crypto from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(crypto.scrypt);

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

async function loadArgon2(): Promise<typeof import("@node-rs/argon2") | null> {
  try {
    return await import("@node-rs/argon2");
  } catch {
    return null;
  }
}

async function hashWithScrypt(plainPassword: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = (await scryptAsync(plainPassword, salt, 64)) as Buffer;
  return `$scrypt$${salt}$${derived.toString("hex")}`;
}

async function verifyWithScrypt(hashStr: string, plainPassword: string): Promise<boolean> {
  const parts = hashStr.split("$");
  // Format: ["", "scrypt", salt, hexKey]
  if (parts.length !== 4 || parts[1] !== "scrypt" || !parts[2] || !parts[3]) {
    return false;
  }
  const derived = (await scryptAsync(plainPassword, parts[2], 64)) as Buffer;
  const expected = Buffer.from(parts[3], "hex");
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

/**
 * Hash a password with Argon2id (OWASP recommended) and automatically fall back
 * to Node's built-in memory-hard scrypt if the native argon2 binary is unavailable on serverless.
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  const argon2 = await loadArgon2();
  if (argon2) {
    return argon2.hash(plainPassword, {
      algorithm: 2, // Argon2id
      memoryCost: 19456, // 19 MiB
      timeCost: 2,
      parallelism: 1,
    });
  }
  return hashWithScrypt(plainPassword);
}

export async function verifyPassword(hashStr: string, plainPassword: string): Promise<boolean> {
  try {
    if (hashStr.startsWith("$scrypt$")) {
      return await verifyWithScrypt(hashStr, plainPassword);
    }
    const argon2 = await loadArgon2();
    if (!argon2) {
      return false;
    }
    return await argon2.verify(hashStr, plainPassword);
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
