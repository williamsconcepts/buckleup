import { PrismaClient } from "@prisma/client";
import { validateSeedCatalog } from "../src/lib/db/seed-data";

const prisma = new PrismaClient();

async function main() {
  const { categories, courses } = validateSeedCatalog();

  console.log(`Seeding ${categories.length} categories and ${courses.length} courses...`);

  const categoryMap = new Map<string, string>();

  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        courseType: cat.courseType,
        displayOrder: cat.displayOrder,
      },
      create: {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        courseType: cat.courseType,
        displayOrder: cat.displayOrder,
      },
    });

    categoryMap.set(cat.slug, record.id);

    if (cat.defaultPriceRule) {
      await prisma.priceRule.upsert({
        where: { categoryId: record.id },
        update: {
          minPriceKobo: cat.defaultPriceRule.minPriceKobo,
          maxPriceKobo: cat.defaultPriceRule.maxPriceKobo,
        },
        create: {
          categoryId: record.id,
          minPriceKobo: cat.defaultPriceRule.minPriceKobo,
          maxPriceKobo: cat.defaultPriceRule.maxPriceKobo,
          requireAdminApproval: false,
        },
      });
    }
  }

  for (const course of courses) {
    const categoryId = categoryMap.get(course.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing categoryId for slug: ${course.categorySlug}`);
    }

    const courseRecord = await prisma.course.upsert({
      where: { slug: course.slug },
      update: {
        categoryId,
        title: course.title,
        subtitle: course.subtitle,
        overview: course.overview,
        type: course.type,
        durationWeeks: course.durationWeeks,
      },
      create: {
        categoryId,
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        overview: course.overview,
        type: course.type,
        durationWeeks: course.durationWeeks,
        status: "DRAFT",
      },
    });

    for (const lvl of course.levels) {
      await prisma.courseLevel.upsert({
        where: {
          courseId_level: {
            courseId: courseRecord.id,
            level: lvl.level,
          },
        },
        update: {
          title: lvl.title,
          description: lvl.description,
          isFree: lvl.isFree,
          isActive: lvl.isActive,
          startWeek: lvl.startWeek,
          endWeek: lvl.endWeek,
          requirePreviousLevel: lvl.requirePreviousLevel,
        },
        create: {
          courseId: courseRecord.id,
          level: lvl.level,
          title: lvl.title,
          description: lvl.description,
          priceKobo: lvl.priceKobo,
          currency: "NGN",
          isFree: lvl.isFree,
          isActive: lvl.isActive,
          startWeek: lvl.startWeek,
          endWeek: lvl.endWeek,
          requirePreviousLevel: lvl.requirePreviousLevel,
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
