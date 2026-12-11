import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireServerRole } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/rbac";
import { PricingError, updateCourseLevelPrice } from "@/services/pricing.service";

const UpdatePriceSchema = z.object({
  courseLevelId: z.string().min(1),
  newPriceKobo: z.number().int().nonnegative(),
  reason: z.string().max(500).optional(),
});

export async function GET() {
  try {
    const user = await requireServerRole(["INSTRUCTOR", "ADMIN"]);

    const levels = await prisma.courseLevel.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        course: { type: "HARD", deletedAt: null },
        ...(user.role === "INSTRUCTOR"
          ? { instructors: { some: { instructorId: user.id } } }
          : {}),
      },
      include: {
        course: { include: { category: { include: { priceRules: true } } } },
        priceRules: true,
        priceHistory: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: { changedBy: { select: { email: true } } },
        },
      },
      orderBy: [{ course: { title: "asc" } }, { startWeek: "asc" }],
    });

    return NextResponse.json({ levels });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to load pricing." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireServerRole(["INSTRUCTOR", "ADMIN"]);
    const body: unknown = await request.json();
    const parsed = UpdatePriceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid price update payload.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const result = await updateCourseLevelPrice({
      actorId: user.id,
      actorRole: user.role,
      courseLevelId: parsed.data.courseLevelId,
      newPriceKobo: parsed.data.newPriceKobo,
      reason: parsed.data.reason,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof AuthorizationError || error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to update price." }, { status: 500 });
  }
}
