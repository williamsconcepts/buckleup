import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ certId: string }> }
) {
  const { certId } = await context.params;
  const cleaned = certId.trim().toUpperCase();

  const cert = await prisma.certificate.findUnique({
    where: { certificateCode: cleaned },
    include: {
      user: { include: { profile: { select: { firstName: true, lastName: true } } } },
      courseLevel: {
        select: {
          title: true,
          level: true,
          course: { select: { title: true, slug: true } },
        },
      },
    },
  });

  if (!cert) {
    return NextResponse.json({ valid: false, error: "Certificate not found." }, { status: 404 });
  }

  const recipientName = cert.user.profile
    ? `${cert.user.profile.firstName} ${cert.user.profile.lastName}`
    : "Verified Graduate";

  return NextResponse.json({
    valid: cert.revokedAt === null,
    certificateCode: cert.certificateCode,
    recipientName,
    courseTitle: cert.courseLevel.course.title,
    levelTitle: cert.courseLevel.title,
    issuedAt: cert.issuedAt,
    revokedAt: cert.revokedAt,
  });
}
