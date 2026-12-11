import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { requireServerRole } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/rbac";
import { recordAuditLog } from "@/lib/security/audit";
import { importCourseCurriculum } from "@/services/bulk-import.service";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireServerRole(["ADMIN"]);
    const body: unknown = await request.json();

    const result = await importCourseCurriculum(body);

    await recordAuditLog({
      actorId: admin.id,
      action: "COURSE_BULK_IMPORTED",
      entityType: "Course",
      entityId: result.courseId,
      metadata: result,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Curriculum JSON failed schema validation.", details: error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Bulk import failed." },
      { status: 400 }
    );
  }
}
