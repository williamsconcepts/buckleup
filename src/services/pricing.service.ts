import type { CourseType, DiscountType, PriceChangeStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { AuthorizationError } from "@/lib/auth/rbac";
import { recordAuditLog } from "@/lib/security/audit";

export class PricingError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "PricingError";
    this.statusCode = statusCode;
  }
}

export interface EffectivePriceRule {
  minPriceKobo: number;
  maxPriceKobo: number;
  requireAdminApproval: boolean;
}

export interface DiscountInput {
  type: DiscountType;
  value: number;
  startsAt: Date;
  endsAt: Date;
  maxUses: number | null;
  currentUses: number;
  isActive: boolean;
}

/**
 * Pure server-side price validation against soft-skill immutability and min/max bounds.
 */
export function validateProposedPriceKobo(params: {
  courseType: CourseType;
  actorRole: Role;
  newPriceKobo: number;
  rule: EffectivePriceRule | null;
}): void {
  if (params.courseType === "SOFT") {
    throw new PricingError(
      "Soft-skill courses are always free and their price cannot be edited.",
      400
    );
  }
  if (!Number.isInteger(params.newPriceKobo) || params.newPriceKobo < 0) {
    throw new PricingError("Price must be a non-negative integer in kobo.", 400);
  }
  if (params.actorRole === "STUDENT") {
    throw new AuthorizationError("Students cannot modify course prices.", 403);
  }
  if (params.actorRole === "INSTRUCTOR" && params.rule) {
    if (
      params.newPriceKobo < params.rule.minPriceKobo ||
      params.newPriceKobo > params.rule.maxPriceKobo
    ) {
      throw new PricingError(
        `Instructor price must stay within allowed range (${params.rule.minPriceKobo}–${params.rule.maxPriceKobo} kobo).`,
        400
      );
    }
  }
}

/**
 * Compute discounted price in integer kobo (never drops below 0 or below category min when enforced).
 */
export function applyDiscountKobo(
  basePriceKobo: number,
  discount: DiscountInput | null,
  now = new Date()
): { finalPriceKobo: number; discountAmountKobo: number } {
  if (!Number.isInteger(basePriceKobo) || basePriceKobo < 0) {
    throw new PricingError("Base price must be a non-negative integer in kobo.");
  }
  if (!discount) {
    return { finalPriceKobo: basePriceKobo, discountAmountKobo: 0 };
  }
  if (!discount.isActive) {
    throw new PricingError("Promo code is no longer active.");
  }
  if (now < discount.startsAt || now > discount.endsAt) {
    throw new PricingError("Promo code is outside its valid date range.");
  }
  if (discount.maxUses !== null && discount.currentUses >= discount.maxUses) {
    throw new PricingError("Promo code usage limit has been reached.");
  }

  let discountAmountKobo = 0;
  if (discount.type === "PERCENTAGE") {
    if (discount.value <= 0 || discount.value > 100) {
      throw new PricingError("Invalid percentage discount.");
    }
    discountAmountKobo = Math.floor((basePriceKobo * discount.value) / 100);
  } else {
    if (!Number.isInteger(discount.value) || discount.value <= 0) {
      throw new PricingError("Invalid fixed discount amount.");
    }
    discountAmountKobo = Math.min(basePriceKobo, discount.value);
  }

  return {
    finalPriceKobo: Math.max(0, basePriceKobo - discountAmountKobo),
    discountAmountKobo,
  };
}

/**
 * Update a course level's price (enforcing RBAC, instructor assignment, bounds, approval queue & audit log).
 * Existing enrollments keep their paidAmountKobo snapshot and are never charged again or downgraded.
 */
export async function updateCourseLevelPrice(params: {
  actorId: string;
  actorRole: Role;
  courseLevelId: string;
  newPriceKobo: number;
  reason?: string;
}): Promise<{ status: PriceChangeStatus; priceHistoryId: string; appliedPriceKobo: number }> {
  const level = await prisma.courseLevel.findFirst({
    where: { id: params.courseLevelId, deletedAt: null },
    include: {
      course: { include: { category: true } },
      priceRules: true,
      instructors: { where: { instructorId: params.actorId } },
    },
  });

  if (!level) {
    throw new PricingError("Course level not found.", 404);
  }

  if (params.actorRole === "INSTRUCTOR" && level.instructors.length === 0) {
    throw new AuthorizationError(
      "Instructors can only edit prices for course levels they are assigned to teach.",
      403
    );
  }

  const levelRule = level.priceRules[0];
  const categoryRule = levelRule
    ? null
    : await prisma.priceRule.findUnique({ where: { categoryId: level.course.categoryId } });
  const effectiveRule = levelRule ?? categoryRule;

  validateProposedPriceKobo({
    courseType: level.course.type,
    actorRole: params.actorRole,
    newPriceKobo: params.newPriceKobo,
    rule: effectiveRule
      ? {
          minPriceKobo: effectiveRule.minPriceKobo,
          maxPriceKobo: effectiveRule.maxPriceKobo,
          requireAdminApproval: effectiveRule.requireAdminApproval,
        }
      : null,
  });

  const needsApproval =
    params.actorRole === "INSTRUCTOR" && Boolean(effectiveRule?.requireAdminApproval);
  const status: PriceChangeStatus = needsApproval ? "PENDING_APPROVAL" : "APPLIED";

  const history = await prisma.$transaction(async (tx) => {
    const record = await tx.priceHistory.create({
      data: {
        courseLevelId: level.id,
        oldPriceKobo: level.priceKobo,
        newPriceKobo: params.newPriceKobo,
        changedById: params.actorId,
        approvedById: needsApproval ? null : params.actorId,
        status,
        reason: params.reason ?? null,
        resolvedAt: needsApproval ? null : new Date(),
      },
    });

    if (!needsApproval) {
      await tx.courseLevel.update({
        where: { id: level.id },
        data: { priceKobo: params.newPriceKobo, isFree: params.newPriceKobo === 0 },
      });
    }

    return record;
  });

  await recordAuditLog({
    actorId: params.actorId,
    action: needsApproval ? "PRICE_CHANGE_REQUESTED" : "PRICE_CHANGED",
    entityType: "CourseLevel",
    entityId: level.id,
    metadata: {
      oldPriceKobo: level.priceKobo,
      newPriceKobo: params.newPriceKobo,
      status,
      reason: params.reason ?? null,
    },
  });

  return {
    status,
    priceHistoryId: history.id,
    appliedPriceKobo: needsApproval ? level.priceKobo : params.newPriceKobo,
  };
}

/**
 * Admin approves or rejects a pending instructor price change.
 */
export async function reviewPendingPriceChange(params: {
  adminId: string;
  priceHistoryId: string;
  approve: boolean;
}): Promise<{ status: PriceChangeStatus }> {
  const entry = await prisma.priceHistory.findUnique({
    where: { id: params.priceHistoryId },
  });

  if (!entry || entry.status !== "PENDING_APPROVAL") {
    throw new PricingError("Pending price change not found.", 404);
  }

  const nextStatus: PriceChangeStatus = params.approve ? "APPLIED" : "REJECTED";

  await prisma.$transaction(async (tx) => {
    await tx.priceHistory.update({
      where: { id: entry.id },
      data: {
        status: nextStatus,
        approvedById: params.adminId,
        resolvedAt: new Date(),
      },
    });

    if (params.approve) {
      await tx.courseLevel.update({
        where: { id: entry.courseLevelId },
        data: { priceKobo: entry.newPriceKobo },
      });
    }
  });

  await recordAuditLog({
    actorId: params.adminId,
    action: params.approve ? "PRICE_CHANGE_APPROVED" : "PRICE_CHANGE_REJECTED",
    entityType: "PriceHistory",
    entityId: entry.id,
    metadata: {
      courseLevelId: entry.courseLevelId,
      oldPriceKobo: entry.oldPriceKobo,
      newPriceKobo: entry.newPriceKobo,
    },
  });

  return { status: nextStatus };
}
