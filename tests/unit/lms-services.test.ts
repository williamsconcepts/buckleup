import fs from "fs";
import path from "path";
import crypto from "crypto";
import { describe, expect, it, beforeEach } from "vitest";
import {
  applyDiscountKobo,
  PricingError,
  validateProposedPriceKobo,
} from "@/services/pricing.service";
import { AuthorizationError } from "@/lib/auth/rbac";
import { generatePaymentReference, verifyPaystackSignature } from "@/lib/payments/paystack";
import { assertVerifiedAmountMatches, PaymentServiceError } from "@/services/payment.service";
import {
  calculateProgressPercent,
  evaluateLevelAccess,
  gradeQuizAttempt,
} from "@/services/learning.service";
import {
  AssignmentError,
  canStudentSubmit,
  CreateSubmissionSchema,
  validateGradingAction,
} from "@/services/assignment.service";
import {
  evaluateCertificateEligibility,
  generateCertificateCode,
  generateCertificatePdfBytes,
} from "@/services/certificate.service";
import { CourseBulkImportSchema } from "@/services/bulk-import.service";
import { clearJobQueue, enqueueJob, getRecentJobs, registerJobHandler } from "@/lib/jobs/queue";
import { buildGradeNotificationEmail, buildPaymentReceiptEmail } from "@/lib/email/mailer";

describe("Editable pricing & promo discount rules", () => {
  it("blocks editing soft-skill courses, student edits, and out-of-range instructor edits", () => {
    const rule = { minPriceKobo: 1500000, maxPriceKobo: 10000000, requireAdminApproval: false };

    expect(() =>
      validateProposedPriceKobo({
        courseType: "SOFT",
        actorRole: "ADMIN",
        newPriceKobo: 500000,
        rule,
      })
    ).toThrow(PricingError);

    expect(() =>
      validateProposedPriceKobo({
        courseType: "HARD",
        actorRole: "STUDENT",
        newPriceKobo: 3000000,
        rule,
      })
    ).toThrow(AuthorizationError);

    expect(() =>
      validateProposedPriceKobo({
        courseType: "HARD",
        actorRole: "INSTRUCTOR",
        newPriceKobo: 500000,
        rule,
      })
    ).toThrow(PricingError);

    expect(() =>
      validateProposedPriceKobo({
        courseType: "HARD",
        actorRole: "INSTRUCTOR",
        newPriceKobo: 3500000,
        rule,
      })
    ).not.toThrow();

    // Admin can set prices outside instructor guardrails
    expect(() =>
      validateProposedPriceKobo({
        courseType: "HARD",
        actorRole: "ADMIN",
        newPriceKobo: 12000000,
        rule,
      })
    ).not.toThrow();
  });

  it("calculates percentage and fixed kobo promo discounts safely", () => {
    const now = new Date("2026-10-15T12:00:00Z");
    const activeWindow = {
      startsAt: new Date("2026-10-01T00:00:00Z"),
      endsAt: new Date("2026-10-31T23:59:59Z"),
      maxUses: 10,
      currentUses: 2,
      isActive: true,
    };

    const pct = applyDiscountKobo(3500000, { ...activeWindow, type: "PERCENTAGE", value: 20 }, now);
    expect(pct.discountAmountKobo).toBe(700000);
    expect(pct.finalPriceKobo).toBe(2800000);

    const fixed = applyDiscountKobo(
      3500000,
      { ...activeWindow, type: "FIXED_KOBO", value: 500000 },
      now
    );
    expect(fixed.finalPriceKobo).toBe(3000000);

    expect(() =>
      applyDiscountKobo(
        3500000,
        { ...activeWindow, currentUses: 10, type: "PERCENTAGE", value: 10 },
        now
      )
    ).toThrow(PricingError);

    expect(() =>
      applyDiscountKobo(
        3500000,
        { ...activeWindow, isActive: false, type: "PERCENTAGE", value: 10 },
        now
      )
    ).toThrow(PricingError);
  });
});

describe("Paystack webhook signature & amount-tampering protection", () => {
  it("verifies valid HMAC-SHA512 signatures and rejects forged or tampered payloads", () => {
    const secret = "sk_test_buckleup_secret_key";
    const body = JSON.stringify({
      event: "charge.success",
      data: { reference: "BUA-123", amount: 3500000 },
    });
    const sig = crypto.createHmac("sha512", secret).update(body).digest("hex");

    expect(verifyPaystackSignature(body, sig, secret)).toBe(true);
    expect(verifyPaystackSignature(body + " ", sig, secret)).toBe(false);
    expect(verifyPaystackSignature(body, "forged-sig", secret)).toBe(false);
    expect(verifyPaystackSignature("", sig, secret)).toBe(false);
    expect(generatePaymentReference("BUA")).toMatch(/^BUA-\d+-[A-F0-9]{16}$/);
  });

  it("rejects mismatched amounts or non-NGN currencies", () => {
    expect(() =>
      assertVerifiedAmountMatches({
        expectedAmountKobo: 3500000,
        verifiedAmountKobo: 3500000,
        verifiedCurrency: "NGN",
      })
    ).not.toThrow();

    expect(() =>
      assertVerifiedAmountMatches({
        expectedAmountKobo: 3500000,
        verifiedAmountKobo: 10000,
        verifiedCurrency: "NGN",
      })
    ).toThrow(PaymentServiceError);

    expect(() =>
      assertVerifiedAmountMatches({
        expectedAmountKobo: 3500000,
        verifiedAmountKobo: 3500000,
        verifiedCurrency: "USD",
      })
    ).toThrow(PaymentServiceError);
  });
});

describe("Learning access rules, progress, quizzes, assignments & certificates", () => {
  it("enforces level unlock rules for soft skills, beginner, intermediate, and inactive advanced", () => {
    expect(
      evaluateLevelAccess({
        courseType: "SOFT",
        level: "BEGINNER",
        isFree: true,
        isActive: true,
        hasActiveEnrollment: true,
        hasVerifiedPayment: false,
        requirePreviousLevel: false,
        hasCompletedPreviousLevel: false,
      }).canAccess
    ).toBe(true);

    expect(
      evaluateLevelAccess({
        courseType: "HARD",
        level: "BEGINNER",
        isFree: false,
        isActive: true,
        hasActiveEnrollment: true,
        hasVerifiedPayment: false,
        requirePreviousLevel: false,
        hasCompletedPreviousLevel: false,
      }).canAccess
    ).toBe(false);

    expect(
      evaluateLevelAccess({
        courseType: "HARD",
        level: "INTERMEDIATE",
        isFree: false,
        isActive: true,
        hasActiveEnrollment: true,
        hasVerifiedPayment: true,
        requirePreviousLevel: true,
        hasCompletedPreviousLevel: false,
      }).canAccess
    ).toBe(false);

    expect(
      evaluateLevelAccess({
        courseType: "HARD",
        level: "ADVANCED",
        isFree: false,
        isActive: false,
        hasActiveEnrollment: false,
        hasVerifiedPayment: false,
        requirePreviousLevel: true,
        hasCompletedPreviousLevel: true,
      }).canAccess
    ).toBe(false);
  });

  it("auto-grades quizzes and computes progress percentages", () => {
    expect(calculateProgressPercent(3, 6)).toBe(50);
    expect(calculateProgressPercent(0, 0)).toBe(0);

    const quiz = [
      { id: "q1", prompt: "2+2?", options: ["3", "4"], correctOptionIndex: 1 },
      { id: "q2", prompt: "NGN unit?", options: ["kobo", "cent"], correctOptionIndex: 0 },
    ];
    const pass = gradeQuizAttempt(quiz, { q1: 1, q2: 0 });
    expect(pass.scorePercent).toBe(100);
    expect(pass.passed).toBe(true);

    const fail = gradeQuizAttempt(quiz, { q1: 0, q2: 1 });
    expect(fail.scorePercent).toBe(0);
    expect(fail.passed).toBe(false);
  });

  it("enforces assignment submission and grading guards", () => {
    expect(
      CreateSubmissionSchema.safeParse({
        assignmentId: "a1",
        submissionType: "LINK",
        linkUrl: "https://github.com/student/project",
      }).success
    ).toBe(true);

    expect(canStudentSubmit({ existingStatus: "GRADED", dueAt: null }).allowed).toBe(false);
    expect(
      canStudentSubmit({
        existingStatus: null,
        dueAt: new Date("2020-01-01T00:00:00Z"),
        now: new Date("2026-01-01T00:00:00Z"),
      }).allowed
    ).toBe(false);

    expect(() =>
      validateGradingAction({
        actorRole: "STUDENT",
        isAssignedInstructor: false,
        grade: 90,
        maxScore: 100,
        feedback: "Self grade",
      })
    ).toThrow(AuthorizationError);

    expect(() =>
      validateGradingAction({
        actorRole: "INSTRUCTOR",
        isAssignedInstructor: true,
        grade: 120,
        maxScore: 100,
        feedback: "Too high",
      })
    ).toThrow(AssignmentError);

    const ok = validateGradingAction({
      actorRole: "INSTRUCTOR",
      isAssignedInstructor: true,
      grade: 88,
      maxScore: 100,
      feedback: "<p>Well done</p><script>bad()</script>",
    });
    expect(ok.sanitizedFeedback).not.toContain("<script>");
  });

  it("evaluates certificate eligibility and generates valid PDF bytes", async () => {
    expect(
      evaluateCertificateEligibility({
        totalWeeks: 6,
        completedWeeks: 6,
        totalRequiredAssignments: 6,
        passedAssignments: 6,
        hasCapstone: true,
        capstonePassed: true,
      }).eligible
    ).toBe(true);

    expect(
      evaluateCertificateEligibility({
        totalWeeks: 6,
        completedWeeks: 4,
        totalRequiredAssignments: 6,
        passedAssignments: 5,
        hasCapstone: true,
        capstonePassed: false,
      }).missingRequirements
    ).toHaveLength(3);

    const code = generateCertificateCode(2026);
    expect(code).toMatch(/^BUA-2026-[A-F0-9]{8}$/);

    const pdfBytes = await generateCertificatePdfBytes({
      studentName: "Adaobi Nwosu",
      courseTitle: "JavaScript",
      levelTitle: "Intermediate (Weeks 7-12)",
      certificateCode: code,
      issuedAt: new Date("2026-10-15"),
      verificationUrl: `https://buckleupacademy.org/verify/${code}`,
    });
    // PDF magic header "%PDF"
    expect(Buffer.from(pdfBytes.slice(0, 4)).toString("utf8")).toBe("%PDF");
  });
});

describe("Background job queue, email builders & all 18 generated course.json files", () => {
  beforeEach(() => clearJobQueue());

  it("executes and retries background jobs and builds transactional emails", async () => {
    let tries = 0;
    registerJobHandler("send-receipt", async () => {
      tries += 1;
      if (tries === 1) throw new Error("Transient error");
    });

    const job = await enqueueJob("send-receipt", { paymentId: "p1" }, 3);
    expect(job.status).toBe("completed");
    expect(job.attempts).toBe(2);
    expect(getRecentJobs()).toHaveLength(1);

    const missing = await enqueueJob("unknown-job", {});
    expect(missing.status).toBe("failed");

    const receipt = buildPaymentReceiptEmail({
      to: "ada@example.com",
      studentName: "Ada",
      courseTitle: "SQL",
      levelTitle: "Beginner",
      amountKobo: 3000000,
      reference: "BUA-1",
    });
    expect(receipt.subject).toContain("₦30,000");

    const gradeMail = buildGradeNotificationEmail({
      to: "ada@example.com",
      studentName: "Ada",
      assignmentTitle: "Week 2 Joins",
      grade: 92,
      maxScore: 100,
      status: "GRADED",
      feedback: "Clean SQL!",
    });
    expect(gradeMail.text).toContain("92 / 100");
  });

  it("validates every generated hard-skill (10) and soft-skill (8) course.json against bulk-import schema", () => {
    const contentRoot = path.join(process.cwd(), "content");
    let count = 0;

    for (const group of ["hard-skills", "soft-skills"] as const) {
      const dir = path.join(contentRoot, group);
      for (const slug of fs.readdirSync(dir)) {
        const filePath = path.join(dir, slug, "course.json");
        if (!fs.existsSync(filePath)) continue;
        const parsed = CourseBulkImportSchema.parse(JSON.parse(fs.readFileSync(filePath, "utf8")));
        expect(parsed.slug).toBe(slug);
        if (group === "hard-skills") {
          expect(parsed.weeks).toHaveLength(12);
        }
        count += 1;
      }
    }

    expect(count).toBe(18);
  });
});
