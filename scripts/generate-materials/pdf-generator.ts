import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { CourseBulkImportPayload } from "../../src/services/bulk-import.service";

const NAVY = rgb(22 / 255, 33 / 255, 61 / 255); // #16213D
const ORANGE = rgb(237 / 255, 125 / 255, 49 / 255); // #ED7D31
const SLATE = rgb(68 / 255, 84 / 255, 106 / 255); // #44546A
const TINT = rgb(243 / 255, 244 / 255, 249 / 255); // #F3F4F9
const WHITE = rgb(1, 1, 1);

function sanitizePdfText(text: string): string {
  // WinAnsi safe replacement for smart punctuation
  return text
    .replace(/[—–]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/·/g, "|")
    .replace(/₦/g, "NGN ")
    .replace(/[^\x20-\x7E]/g, " ");
}

function wrapText(text: string, maxChars = 84): string[] {
  const words = sanitizePdfText(text).split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateWeeklyGuidePdf(
  course: CourseBulkImportPayload,
  week: CourseBulkImportPayload["weeks"][number]
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  let page = doc.addPage([595, 842]); // A4 Portrait (mobile-friendly)
  let y = 760;

  const drawHeader = () => {
    page.drawRectangle({ x: 0, y: 780, width: 595, height: 62, color: NAVY });
    page.drawRectangle({ x: 0, y: 775, width: 595, height: 5, color: ORANGE });
    page.drawText("BUCKLE UP ACADEMY — WEEKLY STUDY GUIDE", {
      x: 40,
      y: 814,
      size: 10,
      font: bold,
      color: rgb(254 / 255, 161 / 255, 103 / 255),
    });
    page.drawText(sanitizePdfText(`${course.title} | Week ${week.weekNumber} (${week.level})`), {
      x: 40,
      y: 792,
      size: 15,
      font: bold,
      color: WHITE,
    });
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < 56) {
      page = doc.addPage([595, 842]);
      y = 790;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    y -= 10;
    page.drawRectangle({ x: 40, y: y - 4, width: 515, height: 22, color: TINT });
    page.drawRectangle({ x: 40, y: y - 4, width: 4, height: 22, color: ORANGE });
    page.drawText(sanitizePdfText(title), { x: 52, y: y + 2, size: 11, font: bold, color: NAVY });
    y -= 24;
  };

  const drawParagraph = (text: string, indent = 40, size = 10) => {
    const lines = wrapText(text, indent > 40 ? 78 : 86);
    for (const line of lines) {
      ensureSpace(16);
      page.drawText(line, { x: indent, y, size, font: regular, color: SLATE });
      y -= 14;
    }
    y -= 4;
  };

  drawHeader();
  y = 748;

  page.drawText(sanitizePdfText(week.title), { x: 40, y, size: 16, font: bold, color: NAVY });
  y -= 20;
  drawParagraph(week.summary);

  drawSectionHeading("1. Learning Objectives");
  for (const obj of week.learningObjectives) {
    drawParagraph(`- ${obj}`, 46);
  }

  drawSectionHeading("2. Core Concepts & Worked Walkthroughs");
  for (const [idx, lesson] of week.lessons.entries()) {
    ensureSpace(28);
    page.drawText(sanitizePdfText(`${idx + 1}. ${lesson.title}`), {
      x: 40,
      y,
      size: 10.5,
      font: bold,
      color: NAVY,
    });
    y -= 14;
    drawParagraph(lesson.content ?? "Follow the guided steps in your browser tool.", 48);
  }

  drawSectionHeading(`3. Hands-On Practice (${week.practiceTask.tool})`);
  drawParagraph(`${week.practiceTask.title}: ${week.practiceTask.instructions}`);

  if (week.assignment) {
    drawSectionHeading(`4. Graded Assignment (${week.assignment.maxScore} pts)`);
    drawParagraph(`${week.assignment.title}: ${week.assignment.instructions}`);
    for (const r of week.assignment.rubric) {
      drawParagraph(`- ${r.criterion} (${r.points} pts): ${r.description}`, 46, 9.5);
    }
  }

  if (week.keyTerms && week.keyTerms.length > 0) {
    drawSectionHeading("5. Key Terms");
    for (const kt of week.keyTerms) {
      drawParagraph(`${kt.term}: ${kt.definition}`, 44, 9.5);
    }
  }

  if (week.furtherReading && week.furtherReading.length > 0) {
    drawSectionHeading("6. Further Reading (Free Resources)");
    for (const ref of week.furtherReading) {
      drawParagraph(`- ${ref.title}: ${ref.url}`, 44, 9.5);
    }
  }

  return doc.save();
}

export async function generateSoftSkillSummaryPdf(
  course: CourseBulkImportPayload
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  const page = doc.addPage([595, 842]);
  page.drawRectangle({ x: 0, y: 775, width: 595, height: 67, color: NAVY });
  page.drawRectangle({ x: 0, y: 770, width: 595, height: 5, color: ORANGE });
  page.drawText("BUCKLE UP ACADEMY — FREE SOFT-SKILL ONE-PAGE SUMMARY", {
    x: 40,
    y: 816,
    size: 10,
    font: bold,
    color: rgb(254 / 255, 161 / 255, 103 / 255),
  });
  page.drawText(sanitizePdfText(course.title), {
    x: 40,
    y: 790,
    size: 17,
    font: bold,
    color: WHITE,
  });

  let y = 740;
  const writeLines = (text: string, size = 10, isBold = false, x = 40) => {
    for (const line of wrapText(text, x > 40 ? 78 : 86)) {
      if (y < 48) return;
      page.drawText(line, {
        x,
        y,
        size,
        font: isBold ? bold : regular,
        color: isBold ? NAVY : SLATE,
      });
      y -= size + 4;
    }
    y -= 4;
  };

  writeLines(course.overview, 10.5, false);
  y -= 6;
  writeLines("Key Takeaways & Lessons", 12, true);
  for (const w of course.weeks) {
    for (const lesson of w.lessons) {
      writeLines(`- ${lesson.title}: ${lesson.content ?? ""}`, 9.5, false, 46);
    }
  }

  y -= 6;
  writeLines("Personal Reflection Exercise", 12, true);
  if (course.weeks[0]) {
    writeLines(course.weeks[0].practiceTask.instructions, 10, false, 46);
  }

  y -= 6;
  writeLines("Recommended Free Resources", 12, true);
  for (const w of course.weeks) {
    for (const ref of w.furtherReading ?? []) {
      writeLines(`- ${ref.title} (${ref.url})`, 9, false, 46);
    }
  }

  return doc.save();
}
