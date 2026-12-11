import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireServerRole } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/rbac";
import { recordAuditLog } from "@/lib/security/audit";
import { PricingError, reviewPendingPriceChange } from "@/services/pricing.service";

const UpsertRuleSchema = z
  .object({
    categoryId: z.string().min(1).optional(),
    courseLevelId: z.string().min(1).optional(),
    minPriceKobo: z.number().int().nonnegative(),
    maxPriceKobo: z.number().int().positive(),
    requireAdminApproval: z.boolean().default(false),
  })
  .refine((r) => Boolean(r.categoryId) !== Boolean(r.courseLevelId), {
    message: "Provide either categoryId or courseLevelId, not both.",
  })
  .refine((r) => r.minPriceKobo <= r.maxPriceKobo, {
    message: "minPriceKobo must be <= maxPriceKobo.",
  });

const ReviewChangeSchema = z.object({
  priceHistoryId: z.string().min(1),
  approve: z.boolean(),
});

export async function GET() {
  try {
    await requireServerRole(["ADMIN"]);
    const [rules, pendingQueue] = await Promise.all([
      prisma.priceRule.findMany({
        include: {
          category: { select: { id: true, name: true, slug: true } },
          courseLevel: { select: { id: true, title: true } },
        },
      }),
      prisma.priceHistory.findMany({
        where: { status: "PENDING_APPROVAL" },
        orderBy: { createdAt: "asc" },
        include: {
          courseLevel: { select: { id: true, title: true } },
          changedBy: { select: { email: true } },
        },
      }),
    ]);

    return NextResponse.json({ rules, pendingQueue });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to load admin pricing." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await requireServerRole(["ADMIN"]);
    const body: unknown = await request.json();
    const parsed = UpsertRuleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid price rule." }, { status: 400 });
    }

    const { categoryId, courseLevelId, minPriceKobo, maxPriceKobo, requireAdminApproval } =
      parsed.data;

    const rule = categoryId
      ? await prisma.priceRule.upsert({
          where: { categoryId },
          update: { minPriceKobo, maxPriceKobo, requireAdminApproval, updatedById: admin.id },
          create: {
            categoryId,
            minPriceKobo,
            maxPriceKobo,
            requireAdminApproval,
            updatedById: admin.id,
          },
        })
      : await prisma.priceRule.upsert({
          where: { courseLevelId: courseLevelId! },
          update: { minPriceKobo, maxPriceKobo, requireAdminApproval, updatedById: admin.id },
          create: {
            courseLevelId: courseLevelId!,
            minPriceKobo,
            maxPriceKobo,
            requireAdminApproval,
            updatedById: admin.id,
          },
        });

    await recordAuditLog({
      actorId: admin.id,
      action: "PRICE_RULE_UPDATED",
      entityType: "PriceRule",
      entityId: rule.id,
      metadata: { categoryId, courseLevelId, minPriceKobo, maxPriceKobo, requireAdminApproval },
    });

    return NextResponse.json({ rule });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to save price rule." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireServerRole(["ADMIN"]);
    const body: unknown = await request.json();
    const parsed = ReviewChangeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review request." }, { status: 400 });
    }

    const result = await reviewPendingPriceChange({
      adminId: admin.id,
      priceHistoryId: parsed.data.priceHistoryId,
      approve: parsed.data.approve,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AuthorizationError || error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to review price change." }, { status: 500 });
  }
}
