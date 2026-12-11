import * as OTPAuth from "otpauth";
import type { Role } from "@prisma/client";

const ISSUER = "Buckle Up Academy";

/**
 * Mandatory 2FA for Admin and Instructor accounts; optional for Students.
 */
export function requiresTwoFactor(role: Role): boolean {
  return role === "ADMIN" || role === "INSTRUCTOR";
}

export function generateTotpSetup(email: string): { secret: string; uri: string } {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    label: email,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret,
  });

  return {
    secret: secret.base32,
    uri: totp.toString(),
  };
}

export function verifyTotpCode(secretBase32: string, code: string, timestamp?: number): boolean {
  const cleaned = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleaned)) {
    return false;
  }

  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  });

  const delta = totp.validate({ token: cleaned, window: 1, timestamp });
  return delta !== null;
}
