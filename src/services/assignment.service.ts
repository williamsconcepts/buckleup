import { z } from "zod";
import type { Role, SubmissionStatus } from "@prisma/client";
import { AuthorizationError } from "@/lib/auth/rbac";
import { sanitizeRichText } from "@/lib/security/rate-limit";

export const CreateSubmissionSchema = z
  .object({
    assignmentId: z.string().min(1),
    submissionType: z.enum(["FILE", "TEXT", "LINK"]),
    contentText: z.string().max(20000).optional(),
    fileKey: z.string().max(500).optional(),
    linkUrl: z.string().url().optional(),
  })
  .refine(
    (data) => {
      if (data.submissionType === "TEXT") return Boolean(data.contentText?.trim());
      if (data.submissionType === "FILE") return Boolean(data.fileKey?.trim());
      if (data.submissionType === "LINK") return Boolean(data.linkUrl?.trim());
      return false;
    },
    { message: "Provide the matching text, fileKey, or valid linkUrl for your submission type." }
  );

export const GradeSubmissionSchema = z.object({
  submissionId: z.string().min(1),
  grade: z.number().int().min(0).max(1000),
  maxScore: z.number().int().positive().default(100),
  status: z.enum(["GRADED", "RESUBMIT_REQUESTED"]),
  feedback: z.string().min(5).max(5000),
});

export class AssignmentError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AssignmentError";
    this.statusCode = statusCode;
  }
}

/**
 * Pure business-logic guard against grading abuse:
 * - Only INSTRUCTOR or ADMIN may grade.
 * - Instructors may only grade students assigned to them.
 * - Grade cannot exceed maxScore.
 * - Students cannot overwrite an already-GRADED submission unless RESUBMIT_REQUESTED.
 */
export function validateGradingAction(params: {
  actorRole: Role;
  isAssignedInstructor: boolean;
  grade: number;
  maxScore: number;
  feedback: string;
}): { sanitizedFeedback: string } {
  if (params.actorRole === "STUDENT") {
    throw new AuthorizationError("Students cannot grade assignments.", 403);
  }
  if (params.actorRole === "INSTRUCTOR" && !params.isAssignedInstructor) {
    throw new AuthorizationError(
      "Instructors can only grade submissions for their assigned students.",
      403
    );
  }
  if (!Number.isInteger(params.grade) || params.grade < 0 || params.grade > params.maxScore) {
    throw new AssignmentError(`Grade must be an integer between 0 and ${params.maxScore}.`, 400);
  }
  return { sanitizedFeedback: sanitizeRichText(params.feedback) };
}

export function canStudentSubmit(params: {
  existingStatus: SubmissionStatus | null;
  dueAt: Date | null;
  now?: Date;
}): { allowed: boolean; reason?: string } {
  if (params.existingStatus === "GRADED") {
    return {
      allowed: false,
      reason: "This assignment has already been graded and cannot be overwritten.",
    };
  }
  if (
    params.dueAt &&
    (params.now ?? new Date()) > params.dueAt &&
    params.existingStatus !== "RESUBMIT_REQUESTED"
  ) {
    return {
      allowed: false,
      reason: "The submission deadline has passed.",
    };
  }
  return { allowed: true };
}
