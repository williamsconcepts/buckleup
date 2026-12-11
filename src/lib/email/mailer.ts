import { formatNgnFromKobo } from "@/lib/utils/format";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail(
  message: EmailMessage
): Promise<{ delivered: boolean; id?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Buckle Up Academy <no-reply@buckleupacademy.org>";

  if (!apiKey) {
    // Safe fallback for local dev/testing without external SMTP/Resend credentials
    console.info("[EMAIL_DEV_LOG]", { to: message.to, subject: message.subject });
    return { delivered: true, id: `dev-${Date.now()}` };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email delivery failed with HTTP ${response.status}`);
  }

  const data = (await response.json()) as { id?: string };
  return { delivered: true, id: data.id };
}

export function buildPaymentReceiptEmail(params: {
  to: string;
  studentName: string;
  courseTitle: string;
  levelTitle: string;
  amountKobo: number;
  reference: string;
  instructorName?: string;
}): EmailMessage {
  const formatted = formatNgnFromKobo(params.amountKobo);
  return {
    to: params.to,
    subject: `Payment Receipt — ${params.levelTitle} (${formatted})`,
    text: [
      `Hello ${params.studentName},`,
      "",
      `Your payment of ${formatted} for ${params.courseTitle} (${params.levelTitle}) has been verified.`,
      `Reference: ${params.reference}`,
      params.instructorName
        ? `Assigned Instructor: ${params.instructorName}`
        : "An instructor will be assigned to your cohort shortly.",
      "",
      "Log in to your Buckle Up Academy dashboard to begin Week 1.",
    ].join("\n"),
  };
}

export function buildGradeNotificationEmail(params: {
  to: string;
  studentName: string;
  assignmentTitle: string;
  grade: number;
  maxScore: number;
  status: string;
  feedback?: string;
}): EmailMessage {
  return {
    to: params.to,
    subject: `Assignment Update: ${params.assignmentTitle} (${params.status})`,
    text: [
      `Hello ${params.studentName},`,
      "",
      `Your submission for "${params.assignmentTitle}" has been reviewed.`,
      `Status: ${params.status}`,
      `Score: ${params.grade} / ${params.maxScore}`,
      params.feedback ? `Instructor feedback: ${params.feedback}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}
