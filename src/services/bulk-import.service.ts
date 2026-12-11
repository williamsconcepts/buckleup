import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

export const QuizQuestionImportSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(5),
  options: z.array(z.string().min(1)).min(2).max(6),
  correctOptionIndex: z.number().int().min(0),
  explanation: z.string().optional(),
});

export const LessonImportSchema = z.object({
  title: z.string().min(2),
  type: z.enum(["VIDEO", "TEXT", "FILE", "QUIZ"]),
  content: z.string().optional(),
  videoUrl: z.string().url().optional(),
  durationMinutes: z.number().int().positive().optional(),
  isPreview: z.boolean().optional(),
  quizData: z.array(QuizQuestionImportSchema).optional(),
});

export const AssignmentImportSchema = z.object({
  title: z.string().min(3),
  instructions: z.string().min(10),
  maxScore: z.number().int().positive().default(100),
  deadlineDaysFromEnroll: z.number().int().positive().optional(),
  isCapstone: z.boolean().default(false),
  rubric: z
    .array(
      z.object({
        criterion: z.string().min(2),
        points: z.number().int().positive(),
        description: z.string().min(3),
      })
    )
    .min(1),
});

export const ResourceLinkImportSchema = z.object({
  title: z.string().min(2),
  type: z.enum(["PDF", "PPTX", "LINK"]),
  externalUrl: z.string().url().optional(),
  storageKey: z.string().optional(),
});

export const WeekImportSchema = z.object({
  weekNumber: z.number().int().min(1).max(24),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  title: z.string().min(3),
  summary: z.string().min(10),
  learningObjectives: z.array(z.string().min(3)).min(2),
  topics: z.array(z.string().min(2)).min(2),
  lessons: z.array(LessonImportSchema).min(2),
  practiceTask: z.object({
    title: z.string().min(3),
    instructions: z.string().min(10),
    tool: z.string().min(2),
  }),
  assignment: AssignmentImportSchema.optional(),
  quiz: z.array(QuizQuestionImportSchema).min(3),
  keyTerms: z.array(z.object({ term: z.string(), definition: z.string() })).optional(),
  furtherReading: z.array(z.object({ title: z.string(), url: z.string().url() })).optional(),
  resources: z.array(ResourceLinkImportSchema).optional(),
  isCapstone: z.boolean().default(false),
});

export const CourseBulkImportSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/),
  categorySlug: z.string().min(2),
  title: z.string().min(2),
  subtitle: z.string().min(5),
  overview: z.string().min(15),
  prerequisites: z.string().min(5),
  targetOutcomes: z.array(z.string().min(5)).min(3),
  toolsRequired: z.array(z.string().min(2)).min(1),
  type: z.enum(["SOFT", "HARD"]),
  durationWeeks: z.number().int().min(1).max(24),
  beginnerPriceKobo: z.number().int().nonnegative().default(0),
  intermediatePriceKobo: z.number().int().nonnegative().default(0),
  weeks: z.array(WeekImportSchema).min(1),
});

export type CourseBulkImportPayload = z.infer<typeof CourseBulkImportSchema>;

/**
 * Idempotently import a complete curriculum (Course -> Levels -> Weeks -> Modules -> Lessons -> Assignments -> Quizzes)
 * into PostgreSQL from a validated JSON payload.
 */
export async function importCourseCurriculum(rawPayload: unknown): Promise<{
  courseId: string;
  slug: string;
  weeksImported: number;
  lessonsImported: number;
}> {
  const data = CourseBulkImportSchema.parse(rawPayload);

  const category = await prisma.category.findUnique({ where: { slug: data.categorySlug } });
  if (!category) {
    throw new Error(`Category "${data.categorySlug}" does not exist. Create or seed it first.`);
  }

  const course = await prisma.course.upsert({
    where: { slug: data.slug },
    update: {
      categoryId: category.id,
      title: data.title,
      subtitle: data.subtitle,
      overview: data.overview,
      prerequisites: data.prerequisites,
      targetOutcomes: data.targetOutcomes,
      toolsRequired: data.toolsRequired,
      type: data.type,
      durationWeeks: data.durationWeeks,
      status: "PUBLISHED",
    },
    create: {
      categoryId: category.id,
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle,
      overview: data.overview,
      prerequisites: data.prerequisites,
      targetOutcomes: data.targetOutcomes,
      toolsRequired: data.toolsRequired,
      type: data.type,
      durationWeeks: data.durationWeeks,
      status: "PUBLISHED",
    },
  });

  const levelConfigs =
    data.type === "SOFT"
      ? [
          {
            level: "BEGINNER" as const,
            title: `${data.title} — Self-Paced (${data.durationWeeks} ${data.durationWeeks === 1 ? "Week" : "Weeks"})`,
            priceKobo: 0,
            isFree: true,
            isActive: true,
            startWeek: 1,
            endWeek: data.durationWeeks,
            requirePreviousLevel: false,
          },
        ]
      : [
          {
            level: "BEGINNER" as const,
            title: `${data.title} — Beginner (Weeks 1–6)`,
            priceKobo: data.beginnerPriceKobo,
            isFree: false,
            isActive: true,
            startWeek: 1,
            endWeek: 6,
            requirePreviousLevel: false,
          },
          {
            level: "INTERMEDIATE" as const,
            title: `${data.title} — Intermediate (Weeks 7–12)`,
            priceKobo: data.intermediatePriceKobo,
            isFree: false,
            isActive: true,
            startWeek: 7,
            endWeek: 12,
            requirePreviousLevel: true,
          },
          {
            level: "ADVANCED" as const,
            title: `${data.title} — Advanced (Coming Soon)`,
            priceKobo: 0,
            isFree: false,
            isActive: false,
            startWeek: 13,
            endWeek: 18,
            requirePreviousLevel: true,
          },
        ];

  const levelIdMap = new Map<string, string>();
  for (const cfg of levelConfigs) {
    const lvl = await prisma.courseLevel.upsert({
      where: { courseId_level: { courseId: course.id, level: cfg.level } },
      update: {
        title: cfg.title,
        isFree: cfg.isFree,
        isActive: cfg.isActive,
        startWeek: cfg.startWeek,
        endWeek: cfg.endWeek,
        requirePreviousLevel: cfg.requirePreviousLevel,
      },
      create: {
        courseId: course.id,
        level: cfg.level,
        title: cfg.title,
        priceKobo: cfg.priceKobo,
        currency: "NGN",
        isFree: cfg.isFree,
        isActive: cfg.isActive,
        startWeek: cfg.startWeek,
        endWeek: cfg.endWeek,
        requirePreviousLevel: cfg.requirePreviousLevel,
      },
    });
    levelIdMap.set(cfg.level, lvl.id);
  }

  let lessonsImported = 0;

  for (const week of data.weeks) {
    const courseLevelId = levelIdMap.get(week.level);
    if (!courseLevelId) {
      continue;
    }

    const weekRecord = await prisma.week.upsert({
      where: { courseLevelId_weekNumber: { courseLevelId, weekNumber: week.weekNumber } },
      update: {
        title: week.title,
        summary: week.summary,
        learningObjectives: week.learningObjectives,
        practiceTask: week.practiceTask,
        isCapstone: week.isCapstone,
        displayOrder: week.weekNumber,
      },
      create: {
        courseLevelId,
        weekNumber: week.weekNumber,
        title: week.title,
        summary: week.summary,
        learningObjectives: week.learningObjectives,
        practiceTask: week.practiceTask,
        isCapstone: week.isCapstone,
        displayOrder: week.weekNumber,
      },
    });

    // Replace modules & lessons for idempotent re-imports
    await prisma.module.deleteMany({ where: { weekId: weekRecord.id } });
    const mod = await prisma.module.create({
      data: {
        weekId: weekRecord.id,
        title: `Week ${week.weekNumber}: ${week.title}`,
        description: week.summary,
        displayOrder: 1,
      },
    });

    let lessonOrder = 1;
    for (const lesson of week.lessons) {
      await prisma.lesson.create({
        data: {
          moduleId: mod.id,
          title: lesson.title,
          type: lesson.type,
          content: lesson.content ?? null,
          videoUrl: lesson.videoUrl ?? null,
          durationMinutes: lesson.durationMinutes ?? 15,
          isPreview: lesson.isPreview ?? week.weekNumber === 1,
          quizData: lesson.quizData ?? undefined,
          displayOrder: lessonOrder++,
        },
      });
      lessonsImported += 1;
    }

    // Add weekly quiz lesson
    await prisma.lesson.create({
      data: {
        moduleId: mod.id,
        title: `Week ${week.weekNumber} Knowledge Check Quiz`,
        type: "QUIZ",
        content: `Complete the ${week.quiz.length}-question quiz to verify your understanding of ${week.title}.`,
        durationMinutes: 10,
        quizData: week.quiz,
        displayOrder: lessonOrder++,
      },
    });
    lessonsImported += 1;

    if (week.assignment) {
      await prisma.assignment.deleteMany({ where: { weekId: weekRecord.id } });
      await prisma.assignment.create({
        data: {
          weekId: weekRecord.id,
          title: week.assignment.title,
          instructions: week.assignment.instructions,
          rubric: week.assignment.rubric,
          maxScore: week.assignment.maxScore,
          deadlineDaysFromEnroll: week.assignment.deadlineDaysFromEnroll ?? week.weekNumber * 7,
          isCapstone: week.assignment.isCapstone || week.isCapstone,
        },
      });
    }

    if (week.resources && week.resources.length > 0) {
      let resOrder = 1;
      for (const res of week.resources) {
        await prisma.lessonResource.create({
          data: {
            weekId: weekRecord.id,
            title: res.title,
            type: res.type,
            externalUrl: res.externalUrl ?? null,
            storageKey: res.storageKey ?? null,
            displayOrder: resOrder++,
          },
        });
      }
    }
  }

  return {
    courseId: course.id,
    slug: course.slug,
    weeksImported: data.weeks.length,
    lessonsImported,
  };
}
