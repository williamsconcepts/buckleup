import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireServerRole } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/rbac";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection (=, +, -, @)
  const neutralized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export async function GET() {
  try {
    await requireServerRole(["ADMIN"]);
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 1000,
      include: { actor: { select: { email: true, role: true } } },
    });

    const header = [
      "Timestamp",
      "ActorEmail",
      "ActorRole",
      "Action",
      "EntityType",
      "EntityId",
      "IP",
    ];
    const rows = logs.map((l) => [
      l.createdAt.toISOString(),
      l.actor?.email ?? "system",
      l.actor?.role ?? "SYSTEM",
      l.action,
      l.entityType,
      l.entityId,
      l.ipAddress ?? "",
    ]);

    const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="buckleup-audit-logs-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}
