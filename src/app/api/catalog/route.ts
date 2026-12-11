import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

const CatalogQuerySchema = z.object({
  type: z.enum(["SOFT", "HARD"]).optional(),
  category: z.string().max(80).optional(),
  q: z.string().max(120).optional(),
  level: z.enum(["BEGINNER", "INTERMEDIATE"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = CatalogQuerySchema.safeParse({
    type: searchParams.get("type") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    level: searchParams.get("level") ?? undefined,
    page: searchParams.get("page") ?? 1,
    pageSize: searchParams.get("pageSize") ?? 12,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
  }

  const { type, category, q, level, page, pageSize } = parsed.data;
  const where = {
    deletedAt: null,
    status: "PUBLISHED" as const,
    ...(type ? { type } : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { overview: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(level ? { levels: { some: { level, isActive: true } } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.course.findMany({
      where,
      include: {
        category: { select: { slug: true, name: true } },
        levels: {
          where: { isActive: true, deletedAt: null },
          orderBy: { startWeek: "asc" },
          select: {
            id: true,
            level: true,
            title: true,
            priceKobo: true,
            currency: true,
            isFree: true,
            startWeek: true,
            endWeek: true,
          },
        },
      },
      orderBy: [{ type: "asc" }, { title: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.course.count({ where }),
  ]);

  return NextResponse.json({
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
}
