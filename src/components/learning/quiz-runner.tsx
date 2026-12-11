"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  gradeQuizAttempt,
  type QuizGradeResult,
  type QuizQuestion,
} from "@/services/learning.service";

export function QuizRunner({
  weekNumber,
  questions,
}: {
  weekNumber: number;
  questions: QuizQuestion[];
}) {
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [result, setResult] = React.useState<QuizGradeResult | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(gradeQuizAttempt(questions, answers));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-tint-mid bg-white p-5"
    >
      <div className="flex items-center justify-between border-b border-tint-mid pb-3">
        <h3 className="text-h4 text-navy">Week {weekNumber} Knowledge Check</h3>
        <span className="text-caption tabular-nums text-slate-muted">
          {questions.length} questions · Pass mark 70%
        </span>
      </div>

      {questions.map((q, qIdx) => (
        <fieldset key={q.id} className="space-y-2 border-b border-tint-mid pb-4 last:border-b-0">
          <legend className="text-small font-semibold text-navy">
            {qIdx + 1}. {q.prompt}
          </legend>
          <div className="space-y-1.5">
            {q.options.map((option, optIdx) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-2.5 rounded-md border border-tint-mid px-3 py-2 text-small hover:bg-tint-soft"
              >
                <input
                  type="radio"
                  name={`quiz-${q.id}`}
                  value={optIdx}
                  checked={answers[q.id] === optIdx}
                  onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                  className="h-4 w-4 accent-brand-orange"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {result ? (
        <Alert
          variant={result.passed ? "success" : "warning"}
          title={result.passed ? "Quiz Passed" : "Review & Try Again"}
        >
          You scored <strong className="tabular-nums">{result.scorePercent}%</strong> (
          {result.correctCount} / {result.totalQuestions} correct).
        </Alert>
      ) : null}

      <Button type="submit" variant="primary">
        Submit Quiz
      </Button>
    </form>
  );
}
