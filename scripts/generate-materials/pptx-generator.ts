import PptxGenJS from "pptxgenjs";
import type { CourseBulkImportPayload } from "../../src/services/bulk-import.service";

const BRAND = {
  navy: "16213D",
  navyLight: "212C4D",
  orange: "ED7D31",
  slate: "44546A",
  blue: "1F478F",
  tintSoft: "F3F4F9",
  white: "FFFFFF",
};

/**
 * Programmatically generate a branded 10–15 slide PowerPoint deck for any week.
 */
export async function generateWeeklyDeckPptx(
  course: CourseBulkImportPayload,
  week: CourseBulkImportPayload["weeks"][number],
  outputPath: string
): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Buckle Up Academy";
  pptx.subject = `${course.title} — Week ${week.weekNumber}`;
  pptx.title = `Week ${week.weekNumber}: ${week.title}`;

  const addSlideChrome = (slide: PptxGenJS.Slide, heading: string, slideNum: number) => {
    slide.background = { color: BRAND.white };
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 13.33,
      h: 0.85,
      fill: { color: BRAND.navy },
    });
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0.85,
      w: 13.33,
      h: 0.07,
      fill: { color: BRAND.orange },
    });
    slide.addText(heading, {
      x: 0.5,
      y: 0.18,
      w: 10.5,
      h: 0.5,
      fontSize: 20,
      bold: true,
      color: BRAND.white,
      fontFace: "Arial",
    });
    slide.addText(`Buckle Up Academy | ${course.title} | W${week.weekNumber} | Slide ${slideNum}`, {
      x: 0.5,
      y: 7.05,
      w: 12.3,
      h: 0.3,
      fontSize: 10,
      color: BRAND.slate,
      fontFace: "Arial",
    });
  };

  // Slide 1: Cover (Deep Navy structure + Orange accent bar)
  const s1 = pptx.addSlide();
  s1.background = { color: BRAND.navy };
  s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: 7.5, fill: { color: BRAND.orange } });
  s1.addText("BUCKLE UP ACADEMY", {
    x: 0.8,
    y: 1.2,
    w: 10,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: "FEA167",
    fontFace: "Arial",
  });
  s1.addText(`${course.title}`, {
    x: 0.8,
    y: 1.8,
    w: 11.5,
    h: 0.8,
    fontSize: 34,
    bold: true,
    color: BRAND.white,
    fontFace: "Arial",
  });
  s1.addText(`Week ${week.weekNumber} (${week.level}): ${week.title}`, {
    x: 0.8,
    y: 2.8,
    w: 11.5,
    h: 0.9,
    fontSize: 22,
    color: "DADEEF",
    fontFace: "Arial",
  });
  s1.addText(`Tool Focus: ${course.toolsRequired.join("  |  ")}`, {
    x: 0.8,
    y: 6.2,
    w: 11.5,
    h: 0.4,
    fontSize: 12,
    color: "ABB8E5",
    fontFace: "Arial",
  });

  // Slide 2: Learning Objectives
  const s2 = pptx.addSlide();
  addSlideChrome(s2, "Learning Objectives", 2);
  s2.addText(
    week.learningObjectives.map((obj) => ({
      text: obj,
      options: { bullet: true, breakLine: true },
    })),
    { x: 0.7, y: 1.4, w: 11.8, h: 4.8, fontSize: 18, color: BRAND.navy, paraSpaceAfter: 14 }
  );

  // Slide 3: Weekly Roadmap / Topics
  const s3 = pptx.addSlide();
  addSlideChrome(s3, "This Week's Topics", 3);
  week.topics.forEach((topic, idx) => {
    const yPos = 1.4 + idx * 1.15;
    s3.addShape(pptx.ShapeType.rect, {
      x: 0.7,
      y: yPos,
      w: 11.8,
      h: 0.9,
      fill: { color: BRAND.tintSoft },
      line: { color: "DADEEF", width: 1 },
    });
    s3.addShape(pptx.ShapeType.rect, {
      x: 0.7,
      y: yPos,
      w: 0.12,
      h: 0.9,
      fill: { color: BRAND.orange },
    });
    s3.addText(`${idx + 1}. ${topic}`, {
      x: 1.05,
      y: yPos + 0.2,
      w: 11,
      h: 0.5,
      fontSize: 16,
      bold: true,
      color: BRAND.navy,
    });
  });

  // Slides 4..7: Concept & Worked Example Slides (one per lesson)
  let slideCounter = 4;
  for (const lesson of week.lessons) {
    const slide = pptx.addSlide();
    addSlideChrome(slide, lesson.title, slideCounter++);
    slide.addText(
      lesson.content ?? "Follow the step-by-step walkthrough in your browser workspace.",
      {
        x: 0.7,
        y: 1.4,
        w: 11.8,
        h: 2.6,
        fontSize: 16,
        color: BRAND.slate,
      }
    );
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.7,
      y: 4.3,
      w: 11.8,
      h: 1.9,
      fill: { color: BRAND.tintSoft },
      line: { color: "ABB8E5", width: 1 },
    });
    slide.addText(`Worked Example Tip (${course.toolsRequired[0] ?? "Browser IDE"})`, {
      x: 1.0,
      y: 4.5,
      w: 11,
      h: 0.4,
      fontSize: 14,
      bold: true,
      color: BRAND.blue,
    });
    slide.addText(
      "Build the smallest working version first, test edge cases immediately, and save your progress before moving on.",
      { x: 1.0, y: 5.0, w: 11, h: 0.9, fontSize: 14, color: BRAND.navy }
    );
  }

  // Hands-On Practice Slide
  const sPractice = pptx.addSlide();
  addSlideChrome(sPractice, `Hands-On Practice: ${week.practiceTask.title}`, slideCounter++);
  sPractice.addText(`Recommended Free Tool: ${week.practiceTask.tool}`, {
    x: 0.7,
    y: 1.35,
    w: 11.8,
    h: 0.45,
    fontSize: 15,
    bold: true,
    color: BRAND.blue,
  });
  sPractice.addText(week.practiceTask.instructions, {
    x: 0.7,
    y: 2.0,
    w: 11.8,
    h: 3.5,
    fontSize: 18,
    color: BRAND.navy,
  });

  // Key Terms Slide
  const sTerms = pptx.addSlide();
  addSlideChrome(sTerms, "Key Terms to Remember", slideCounter++);
  const terms =
    week.keyTerms ?? week.topics.map((t) => ({ term: t, definition: "Core weekly concept." }));
  sTerms.addText(
    terms.map((t) => ({
      text: `${t.term} — ${t.definition}`,
      options: { bullet: true, breakLine: true },
    })),
    { x: 0.7, y: 1.4, w: 11.8, h: 5.0, fontSize: 15, color: BRAND.slate, paraSpaceAfter: 10 }
  );

  // Graded Assignment Brief Slide
  if (week.assignment) {
    const sAssign = pptx.addSlide();
    addSlideChrome(sAssign, `Assignment Brief (${week.assignment.maxScore} pts)`, slideCounter++);
    sAssign.addText(week.assignment.title, {
      x: 0.7,
      y: 1.3,
      w: 11.8,
      h: 0.5,
      fontSize: 18,
      bold: true,
      color: BRAND.navy,
    });
    sAssign.addText(week.assignment.instructions, {
      x: 0.7,
      y: 1.95,
      w: 11.8,
      h: 1.8,
      fontSize: 15,
      color: BRAND.slate,
    });
    sAssign.addText(
      week.assignment.rubric.map((r) => ({
        text: `${r.criterion} (${r.points} pts): ${r.description}`,
        options: { bullet: true, breakLine: true },
      })),
      { x: 0.7, y: 3.9, w: 11.8, h: 2.6, fontSize: 14, color: BRAND.navy, paraSpaceAfter: 6 }
    );
  }

  // Recap & Quiz Slide
  const sRecap = pptx.addSlide();
  addSlideChrome(sRecap, "Weekly Recap & Knowledge Check", slideCounter++);
  sRecap.addText(
    [
      {
        text: `Review your Week ${week.weekNumber} PDF Study Guide offline anytime.`,
        options: { bullet: true, breakLine: true },
      },
      {
        text: `Complete the ${week.quiz.length}-question auto-graded quiz in your Buckle Up portal (70% pass mark).`,
        options: { bullet: true, breakLine: true },
      },
      {
        text: "Submit your graded assignment before the weekly deadline for instructor feedback.",
        options: { bullet: true, breakLine: true },
      },
    ],
    { x: 0.7, y: 1.6, w: 11.8, h: 4.2, fontSize: 17, color: BRAND.navy, paraSpaceAfter: 14 }
  );

  await pptx.writeFile({ fileName: outputPath });
}
