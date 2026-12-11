import crypto from "crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface CertificateEligibilityInput {
  totalWeeks: number;
  completedWeeks: number;
  totalRequiredAssignments: number;
  passedAssignments: number;
  hasCapstone: boolean;
  capstonePassed: boolean;
}

export interface CertificateEligibilityResult {
  eligible: boolean;
  missingRequirements: string[];
}

export function evaluateCertificateEligibility(
  input: CertificateEligibilityInput
): CertificateEligibilityResult {
  const missing: string[] = [];

  if (input.totalWeeks > 0 && input.completedWeeks < input.totalWeeks) {
    missing.push(
      `Complete all ${input.totalWeeks} weeks (${input.completedWeeks}/${input.totalWeeks} done).`
    );
  }
  if (
    input.totalRequiredAssignments > 0 &&
    input.passedAssignments < input.totalRequiredAssignments
  ) {
    missing.push(
      `Pass all graded assignments (${input.passedAssignments}/${input.totalRequiredAssignments} passed).`
    );
  }
  if (input.hasCapstone && !input.capstonePassed) {
    missing.push("Pass the Week 12 Capstone Project.");
  }

  return { eligible: missing.length === 0, missingRequirements: missing };
}

export function generateCertificateCode(year = new Date().getFullYear()): string {
  const token = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `BUA-${year}-${token}`;
}

export interface CertificatePdfInput {
  studentName: string;
  courseTitle: string;
  levelTitle: string;
  certificateCode: string;
  issuedAt: Date;
  verificationUrl: string;
}

/**
 * Generate a clean, branded Buckle Up Academy landscape PDF certificate (Navy + Orange accents).
 */
export async function generateCertificatePdfBytes(input: CertificatePdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([842, 595]); // A4 Landscape

  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await doc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(22 / 255, 33 / 255, 61 / 255); // #16213D
  const orange = rgb(237 / 255, 125 / 255, 49 / 255); // #ED7D31
  const slate = rgb(68 / 255, 84 / 255, 106 / 255); // #44546A
  const tint = rgb(243 / 255, 244 / 255, 249 / 255); // #F3F4F9

  // Outer Navy structural border
  page.drawRectangle({ x: 24, y: 24, width: 794, height: 547, borderColor: navy, borderWidth: 4 });
  page.drawRectangle({ x: 36, y: 36, width: 770, height: 523, color: tint });

  // Top Navy banner
  page.drawRectangle({ x: 36, y: 475, width: 770, height: 84, color: navy });
  // Orange accent stripe
  page.drawRectangle({ x: 36, y: 468, width: 770, height: 7, color: orange });

  page.drawText("BUCKLE UP ACADEMY", {
    x: 68,
    y: 512,
    size: 20,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  page.drawText("CERTIFICATE OF COMPLETION", {
    x: 68,
    y: 488,
    size: 11,
    font: regularFont,
    color: rgb(254 / 255, 161 / 255, 103 / 255),
  });

  page.drawText("This certifies that", {
    x: 68,
    y: 412,
    size: 14,
    font: regularFont,
    color: slate,
  });

  page.drawText(input.studentName, {
    x: 68,
    y: 362,
    size: 34,
    font: boldFont,
    color: navy,
  });

  page.drawText(
    "has successfully completed all coursework, graded assignments, and assessments for",
    {
      x: 68,
      y: 318,
      size: 13,
      font: regularFont,
      color: slate,
    }
  );

  page.drawText(input.courseTitle, {
    x: 68,
    y: 274,
    size: 24,
    font: boldFont,
    color: navy,
  });

  page.drawText(input.levelTitle, {
    x: 68,
    y: 244,
    size: 15,
    font: boldFont,
    color: rgb(180 / 255, 78 / 255, 12 / 255),
  });

  const dateStr = input.issuedAt.toISOString().slice(0, 10);
  page.drawText(`Issued: ${dateStr}`, { x: 68, y: 120, size: 11, font: regularFont, color: slate });
  page.drawText(`Certificate ID: ${input.certificateCode}`, {
    x: 68,
    y: 100,
    size: 11,
    font: boldFont,
    color: navy,
  });
  page.drawText(`Verify online: ${input.verificationUrl}`, {
    x: 68,
    y: 78,
    size: 10,
    font: regularFont,
    color: slate,
  });

  return doc.save();
}
