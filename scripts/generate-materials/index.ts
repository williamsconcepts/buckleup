import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import {
  CourseBulkImportSchema,
  type CourseBulkImportPayload,
} from "../../src/services/bulk-import.service";
import { uploadPrivateBuffer } from "../../src/lib/storage/r2";
import { generateSoftSkillSummaryPdf, generateWeeklyGuidePdf } from "./pdf-generator";
import { generateWeeklyDeckPptx } from "./pptx-generator";

async function attachResourcesToDb(params: {
  prisma: PrismaClient;
  courseSlug: string;
  weekNumber: number;
  pdfKey: string;
  pdfSize: number;
  pptxKey?: string;
  pptxSize?: number;
}) {
  const course = await params.prisma.course.findUnique({
    where: { slug: params.courseSlug },
    include: { levels: { include: { weeks: true } } },
  });
  if (!course) return;

  const targetWeek = course.levels
    .flatMap((l) => l.weeks)
    .find((w) => w.weekNumber === params.weekNumber);
  if (!targetWeek) return;

  await params.prisma.lessonResource.create({
    data: {
      weekId: targetWeek.id,
      title: `Week ${String(params.weekNumber).padStart(2, "0")} Study Guide (PDF)`,
      type: "PDF",
      storageKey: params.pdfKey,
      fileSizeBytes: params.pdfSize,
      mimeType: "application/pdf",
      displayOrder: 1,
    },
  });

  if (params.pptxKey && params.pptxSize) {
    await params.prisma.lessonResource.create({
      data: {
        weekId: targetWeek.id,
        title: `Week ${String(params.weekNumber).padStart(2, "0")} Slide Deck (PPTX)`,
        type: "PPTX",
        storageKey: params.pptxKey,
        fileSizeBytes: params.pptxSize,
        mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        displayOrder: 2,
      },
    });
  }
}

async function main() {
  const args = process.argv.slice(2);
  const uploadToR2 = args.includes("--upload-r2");
  const courseFlagIdx = args.indexOf("--course");
  const filterSlug = courseFlagIdx >= 0 ? args[courseFlagIdx + 1] : undefined;

  const contentRoot = path.join(process.cwd(), "content");
  const materialsRoot = path.join(contentRoot, "materials");
  const prisma = uploadToR2 ? new PrismaClient() : null;

  let pdfCount = 0;
  let pptxCount = 0;

  // 1. Hard-skill courses: PDF guide + 11-slide PPTX deck for EVERY week (1..12)
  const hardDir = path.join(contentRoot, "hard-skills");
  for (const slug of fs.readdirSync(hardDir)) {
    if (filterSlug && slug !== filterSlug) continue;
    const jsonPath = path.join(hardDir, slug, "course.json");
    if (!fs.existsSync(jsonPath)) continue;

    const course: CourseBulkImportPayload = CourseBulkImportSchema.parse(
      JSON.parse(fs.readFileSync(jsonPath, "utf8"))
    );

    for (const week of course.weeks) {
      const weekPad = String(week.weekNumber).padStart(2, "0");
      const outDir = path.join(materialsRoot, slug, `week-${weekPad}`);
      fs.mkdirSync(outDir, { recursive: true });

      const pdfPath = path.join(outDir, `week-${weekPad}-guide.pdf`);
      const pptxPath = path.join(outDir, `week-${weekPad}-slides.pptx`);

      const pdfBytes = await generateWeeklyGuidePdf(course, week);
      fs.writeFileSync(pdfPath, pdfBytes);
      pdfCount += 1;

      await generateWeeklyDeckPptx(course, week, pptxPath);
      pptxCount += 1;

      if (uploadToR2 && prisma) {
        const pdfKey = `materials/${slug}/week-${weekPad}/week-${weekPad}-guide.pdf`;
        const pptxKey = `materials/${slug}/week-${weekPad}/week-${weekPad}-slides.pptx`;
        const pptxBuf = fs.readFileSync(pptxPath);
        await uploadPrivateBuffer(pdfKey, pdfBytes, "application/pdf");
        await uploadPrivateBuffer(
          pptxKey,
          pptxBuf,
          "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        );
        await attachResourcesToDb({
          prisma,
          courseSlug: slug,
          weekNumber: week.weekNumber,
          pdfKey,
          pdfSize: pdfBytes.byteLength,
          pptxKey,
          pptxSize: pptxBuf.byteLength,
        });
      }
    }
    console.log(`Generated 12 PDF guides + 12 PPTX decks for ${slug}`);
  }

  // 2. Soft-skill courses: 1-page branded PDF summary for each course
  if (!filterSlug) {
    const softDir = path.join(contentRoot, "soft-skills");
    const softOutDir = path.join(materialsRoot, "soft-skills");
    fs.mkdirSync(softOutDir, { recursive: true });

    for (const slug of fs.readdirSync(softDir)) {
      const jsonPath = path.join(softDir, slug, "course.json");
      if (!fs.existsSync(jsonPath)) continue;

      const course: CourseBulkImportPayload = CourseBulkImportSchema.parse(
        JSON.parse(fs.readFileSync(jsonPath, "utf8"))
      );
      const pdfBytes = await generateSoftSkillSummaryPdf(course);
      fs.writeFileSync(path.join(softOutDir, `${slug}-summary.pdf`), pdfBytes);
      pdfCount += 1;
    }
    console.log("Generated 8 one-page PDF summaries for all soft-skill courses.");
  }

  if (prisma) {
    await prisma.$disconnect();
  }

  console.log(
    `Material generation complete: ${pdfCount} PDFs and ${pptxCount} PPTX decks created.`
  );
}

main().catch((err) => {
  console.error("Material generation failed:", err);
  process.exit(1);
});
