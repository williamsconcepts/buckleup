import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { generateSecureToken, hashPassword, validatePasswordStrength } from "@/lib/auth/password";
import {
  checkRateLimit,
  RATE_LIMIT_PRESETS,
  verifyTurnstileToken,
} from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";
import { sendEmail } from "@/lib/email/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RegisterSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(10).max(128),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  turnstileToken: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkRateLimit(`register:${ip}`, RATE_LIMIT_PRESETS.auth);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken);
  if (!turnstileOk) {
    return NextResponse.json({ error: "Bot verification failed." }, { status: 400 });
  }

  const strength = validatePasswordStrength(parsed.data.password);
  if (!strength.valid) {
    return NextResponse.json({ error: strength.errors.join(" ") }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase().trim();

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const { rawToken, tokenHash } = generateSecureToken();

    // SECURITY: Role is ALWAYS hardcoded to STUDENT on public signup (blocks mass-assignment)
    // Until transactional email (RESEND_API_KEY) is configured, mark emailVerified immediately
    // so new students are signed in smoothly into onboarding.
    const emailConfigured = Boolean(process.env.RESEND_API_KEY);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: "STUDENT",
        emailVerified: emailConfigured ? null : new Date(),
        profile: {
          create: {
            firstName: parsed.data.firstName.trim(),
            lastName: parsed.data.lastName.trim(),
          },
        },
      },
      select: { id: true, email: true, role: true },
    });

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: tokenHash,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    if (emailConfigured) {
      await sendEmail({
        to: email,
        subject: "Verify your Buckle Up Academy email",
        text: `Welcome to Buckle Up Academy! Verify your email: ${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/verify-email?token=${rawToken}`,
      });
    }

    await recordAuditLog({
      actorId: user.id,
      action: "USER_REGISTERED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        message: "Account created! Taking you to your dashboard...",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const isDbUnconfigured =
      !process.env.DATABASE_URL ||
      message.includes("DATABASE_URL") ||
      message.includes("Can't reach database server") ||
      message.includes("does not exist");

    if (isDbUnconfigured) {
      return NextResponse.json(
        {
          error:
            "Database is not connected yet. Set DATABASE_URL in .env and run `npx prisma migrate dev`.",
        },
        { status: 503 }
      );
    }

    console.error("[REGISTER_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to complete registration right now. Please try again." },
      { status: 500 }
    );
  }
}
