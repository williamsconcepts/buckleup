import type { CourseType, LevelTier } from "@prisma/client";
import { clampProgress } from "@/lib/utils/format";

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export interface QuizGradeResult {
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
  passingThreshold: number;
  breakdown: Array<{
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }>;
}

/**
 * Pure auto-grading engine for weekly quizzes.
 */
export function gradeQuizAttempt(
  questions: QuizQuestion[],
  submittedAnswers: Record<string, number>,
  passingThreshold = 70
): QuizGradeResult {
  if (questions.length === 0) {
    return {
      totalQuestions: 0,
      correctCount: 0,
      scorePercent: 100,
      passed: true,
      passingThreshold,
      breakdown: [],
    };
  }

  let correctCount = 0;
  const breakdown = questions.map((q) => {
    const selected = submittedAnswers[q.id];
    const selectedIndex = typeof selected === "number" ? selected : null;
    const isCorrect = selectedIndex === q.correctOptionIndex;
    if (isCorrect) {
      correctCount += 1;
    }
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctOptionIndex,
      isCorrect,
    };
  });

  const scorePercent = clampProgress((correctCount / questions.length) * 100);
  return {
    totalQuestions: questions.length,
    correctCount,
    scorePercent,
    passed: scorePercent >= passingThreshold,
    passingThreshold,
    breakdown,
  };
}

/**
 * Calculate overall progress percentage from completed and total lesson counts.
 */
export function calculateProgressPercent(completedLessons: number, totalLessons: number): number {
  if (totalLessons <= 0 || completedLessons <= 0) {
    return 0;
  }
  return clampProgress((completedLessons / totalLessons) * 100);
}

export interface LevelAccessCheckInput {
  courseType: CourseType;
  level: LevelTier;
  isFree: boolean;
  isActive: boolean;
  hasActiveEnrollment: boolean;
  hasVerifiedPayment: boolean;
  requirePreviousLevel: boolean;
  hasCompletedPreviousLevel: boolean;
}

export interface LevelAccessResult {
  canAccess: boolean;
  reason?: string;
}

/**
 * Enforce Buckle Up Academy level unlock policy:
 * - Inactive levels (e.g. unpopulated ADVANCED) are always locked.
 * - Free soft-skill courses unlock immediately on enrollment.
 * - Hard-skill levels require verified payment AND active enrollment.
 * - Intermediate requires purchase (and Beginner completion when requirePreviousLevel is true).
 */
export function evaluateLevelAccess(input: LevelAccessCheckInput): LevelAccessResult {
  if (!input.isActive) {
    return { canAccess: false, reason: "This level is not yet open for enrollment." };
  }
  if (input.courseType === "SOFT" && input.isFree) {
    return input.hasActiveEnrollment
      ? { canAccess: true }
      : { canAccess: false, reason: "Click Enroll Free to start this self-paced course." };
  }
  if (!input.hasVerifiedPayment) {
    return { canAccess: false, reason: "Payment verification is required to unlock this level." };
  }
  if (
    input.level === "INTERMEDIATE" &&
    input.requirePreviousLevel &&
    !input.hasCompletedPreviousLevel
  ) {
    return {
      canAccess: false,
      reason: "Complete the Beginner level (Weeks 1–6) before starting Intermediate.",
    };
  }
  if (!input.hasActiveEnrollment) {
    return { canAccess: false, reason: "Enrollment record is not active." };
  }
  return { canAccess: true };
}
