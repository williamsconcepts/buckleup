import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  generatePaymentReference,
  initializePaystackTransaction,
  verifyPaystackTransaction,
} from "@/lib/payments/paystack";
import { buildPaymentReceiptEmail, sendEmail } from "@/lib/email/mailer";
import { recordAuditLog } from "@/lib/security/audit";
import { applyDiscountKobo, PricingError } from "@/services/pricing.service";

export class PaymentServiceError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "PaymentServiceError";
    this.statusCode = statusCode;
  }
}

/**
 * Assign the least-loaded instructor registered for a courseLevel to a newly enrolled student.
 */
export async function autoAssignInstructorForEnrollment(params: {
  studentId: string;
  courseLevelId: string;
  enrollmentId: string;
}): Promise<{ instructorId: string; instructorName: string } | null> {
  const candidates = await prisma.courseInstructor.findMany({
    where: { courseLevelId: params.courseLevelId },
    include: {
      instructor: {
        include: {
          profile: true,
          _count: { select: { instructorAssignments: { where: { isActive: true } } } },
        },
      },
    },
  });

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort(
    (a, b) => a.instructor._count.instructorAssignments - b.instructor._count.instructorAssignments
  );

  const chosen = candidates[0];
  if (!chosen) {
    return null;
  }

  await prisma.instructorAssignment.upsert({
    where: { enrollmentId: params.enrollmentId },
    update: { instructorId: chosen.instructorId, isActive: true },
    create: {
      studentId: params.studentId,
      instructorId: chosen.instructorId,
      courseLevelId: params.courseLevelId,
      enrollmentId: params.enrollmentId,
      isActive: true,
    },
  });

  const name = chosen.instructor.profile
    ? `${chosen.instructor.profile.firstName} ${chosen.instructor.profile.lastName}`
    : chosen.instructor.email;

  return { instructorId: chosen.instructorId, instructorName: name };
}

/**
 * Initialize a Paystack checkout session.
 * SECURITY: Always reads the active price from the database on the server. Never accepts client price.
 */
export async function initiateLevelCheckout(params: {
  userId: string;
  userEmail: string;
  courseLevelId: string;
  promoCode?: string;
  callbackUrl: string;
}): Promise<{ reference: string; authorizationUrl: string; amountKobo: number }> {
  const level = await prisma.courseLevel.findFirst({
    where: { id: params.courseLevelId, deletedAt: null, isActive: true },
    include: { course: true },
  });

  if (!level) {
    throw new PaymentServiceError("Course level is not available for purchase.", 404);
  }
  if (level.course.type === "SOFT" || level.isFree) {
    throw new PaymentServiceError("This course is free — enroll directly without payment.", 400);
  }

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: { userId_courseLevelId: { userId: params.userId, courseLevelId: level.id } },
  });
  if (existingEnrollment && existingEnrollment.status === "ACTIVE") {
    throw new PaymentServiceError("You are already enrolled in this course level.", 409);
  }

  let discountId: string | null = null;
  let finalAmountKobo = level.priceKobo;

  if (params.promoCode) {
    const discount = await prisma.discount.findUnique({
      where: { code: params.promoCode.trim().toUpperCase() },
    });
    if (!discount || (discount.courseLevelId && discount.courseLevelId !== level.id)) {
      throw new PricingError("Promo code is invalid for this course level.", 400);
    }
    const applied = applyDiscountKobo(level.priceKobo, discount);
    finalAmountKobo = applied.finalPriceKobo;
    discountId = discount.id;
  }

  const reference = generatePaymentReference("BUA");

  await prisma.payment.create({
    data: {
      userId: params.userId,
      courseLevelId: level.id,
      discountId,
      reference,
      amountKobo: finalAmountKobo,
      currency: "NGN",
      status: "PENDING",
    },
  });

  const paystack = await initializePaystackTransaction({
    email: params.userEmail,
    amountKobo: finalAmountKobo,
    reference,
    callbackUrl: params.callbackUrl,
    metadata: {
      userId: params.userId,
      courseLevelId: level.id,
      courseSlug: level.course.slug,
    },
  });

  return {
    reference: paystack.reference,
    authorizationUrl: paystack.authorizationUrl,
    amountKobo: finalAmountKobo,
  };
}

/**
 * Pure check ensuring Paystack's verified amount & currency strictly match our DB payment record.
 */
export function assertVerifiedAmountMatches(params: {
  expectedAmountKobo: number;
  verifiedAmountKobo: number;
  verifiedCurrency: string;
}): void {
  if (params.verifiedCurrency.toUpperCase() !== "NGN") {
    throw new PaymentServiceError(
      `Currency mismatch: expected NGN, received ${params.verifiedCurrency}`,
      400
    );
  }
  if (params.verifiedAmountKobo !== params.expectedAmountKobo) {
    throw new PaymentServiceError(
      `Amount tampering detected: expected ${params.expectedAmountKobo} kobo, received ${params.verifiedAmountKobo} kobo`,
      400
    );
  }
}

/**
 * Idempotent payment finalization after server-side Paystack verification.
 * Grants access (Enrollment) and assigns an Instructor ONLY after verified SUCCESS.
 */
export async function finalizeVerifiedPayment(params: {
  reference: string;
  verifiedAmountKobo?: number;
  verifiedCurrency?: string;
  paystackId?: string;
  providerPayload?: Prisma.InputJsonValue;
  skipRemoteVerify?: boolean;
}): Promise<{ alreadyProcessed: boolean; enrollmentId: string }> {
  const payment = await prisma.payment.findUnique({
    where: { reference: params.reference },
    include: {
      user: { include: { profile: true } },
      courseLevel: { include: { course: true } },
    },
  });

  if (!payment) {
    throw new PaymentServiceError("Payment reference not found.", 404);
  }

  // Strict idempotency: already processed webhook or retry
  if (payment.status === "SUCCESS") {
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseLevelId: {
          userId: payment.userId,
          courseLevelId: payment.courseLevelId,
        },
      },
    });
    return { alreadyProcessed: true, enrollmentId: existing?.id ?? "" };
  }

  let verifiedAmountKobo = params.verifiedAmountKobo;
  let verifiedCurrency = params.verifiedCurrency ?? "NGN";
  let paystackId = params.paystackId ?? payment.paystackId ?? undefined;
  let providerPayload = params.providerPayload;

  if (!params.skipRemoteVerify) {
    const remote = await verifyPaystackTransaction(payment.reference);
    if (!remote.verified) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", providerPayload: remote.raw as Prisma.InputJsonValue },
      });
      throw new PaymentServiceError(
        "Paystack transaction could not be verified as successful.",
        400
      );
    }
    verifiedAmountKobo = remote.amountKobo;
    verifiedCurrency = remote.currency;
    paystackId = remote.paystackId;
    providerPayload = remote.raw as Prisma.InputJsonValue;
  }

  try {
    assertVerifiedAmountMatches({
      expectedAmountKobo: payment.amountKobo,
      verifiedAmountKobo: verifiedAmountKobo ?? -1,
      verifiedCurrency,
    });
  } catch (err) {
    await recordAuditLog({
      actorId: payment.userId,
      action: "PAYMENT_AMOUNT_MISMATCH",
      entityType: "Payment",
      entityId: payment.id,
      metadata: {
        reference: payment.reference,
        expectedAmountKobo: payment.amountKobo,
        receivedAmountKobo: verifiedAmountKobo ?? null,
        receivedCurrency: verifiedCurrency,
      },
    });
    throw err;
  }

  const enrollment = await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "SUCCESS",
        paystackId,
        providerPayload,
        verifiedAt: new Date(),
      },
    });

    if (payment.discountId) {
      await tx.discount.update({
        where: { id: payment.discountId },
        data: { currentUses: { increment: 1 } },
      });
    }

    return tx.enrollment.upsert({
      where: {
        userId_courseLevelId: {
          userId: payment.userId,
          courseLevelId: payment.courseLevelId,
        },
      },
      update: {
        status: "ACTIVE",
        paidAmountKobo: payment.amountKobo,
      },
      create: {
        userId: payment.userId,
        courseLevelId: payment.courseLevelId,
        status: "ACTIVE",
        paidAmountKobo: payment.amountKobo,
      },
    });
  });

  const assigned = await autoAssignInstructorForEnrollment({
    studentId: payment.userId,
    courseLevelId: payment.courseLevelId,
    enrollmentId: enrollment.id,
  });

  await prisma.notification.create({
    data: {
      userId: payment.userId,
      type: "PAYMENT_RECEIPT",
      title: `Enrolled in ${payment.courseLevel.title}`,
      body: `Your payment (${payment.reference}) was verified. Start Week 1 now.`,
      linkUrl: `/learn/${payment.courseLevel.course.slug}`,
    },
  });

  await recordAuditLog({
    actorId: payment.userId,
    action: "PAYMENT_VERIFIED",
    entityType: "Payment",
    entityId: payment.id,
    metadata: {
      reference: payment.reference,
      amountKobo: payment.amountKobo,
      enrollmentId: enrollment.id,
      instructorId: assigned?.instructorId ?? null,
    },
  });

  const studentName = payment.user.profile
    ? `${payment.user.profile.firstName} ${payment.user.profile.lastName}`
    : payment.user.email;

  await sendEmail(
    buildPaymentReceiptEmail({
      to: payment.user.email,
      studentName,
      courseTitle: payment.courseLevel.course.title,
      levelTitle: payment.courseLevel.title,
      amountKobo: payment.amountKobo,
      reference: payment.reference,
      instructorName: assigned?.instructorName,
    })
  );

  return { alreadyProcessed: false, enrollmentId: enrollment.id };
}
