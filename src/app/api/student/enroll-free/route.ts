import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireServerUser } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/rbac";

const EnrollFreeSchema = z.object({
  courseLevelId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireServerUser();
    const body: unknown = await request.json();
    const parsed = EnrollFreeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid courseLevelId." }, { status: 400 });
    }

    const level = await prisma.courseLevel.findFirst({
      where: { id: parsed.data.courseLevelId, deletedAt: null, isActive: true },
      include: { course: true },
    });

    if (!level) {
      return NextResponse.json({ error: "Course level not found." }, { status: 404 });
    }

    // SECURITY: Block paid hard-skill bypass through the free enrollment endpoint
    if (level.course.type !== "SOFT" || !level.isFree || level.priceKobo > 0) {
      return NextResponse.json(
        { error: "Paid hard-skill courses require Paystack payment verification." },
        { status: 403 }
      );
    }

    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseLevelId: { userId: user.id, courseLevelId: level.id } },
      update: { status: "ACTIVE" },
      create: {
        userId: user.id,
        courseLevelId: level.id,
        status: "ACTIVE",
        paidAmountKobo: 0,
      },
    });

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Enrollment failed." }, { status: 500 });
  }
}
