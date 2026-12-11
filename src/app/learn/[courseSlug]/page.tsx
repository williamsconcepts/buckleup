import fs from "fs";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, CheckCircle2, Download, FileText, Presentation } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-shell";
import { QuizRunner } from "@/components/learning/quiz-runner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { SEED_COURSES } from "@/lib/db/seed-data";
import type { CourseBulkImportPayload } from "@/services/bulk-import.service";

function loadCourseContent(slug: string, type: "SOFT" | "HARD"): CourseBulkImportPayload | null {
  const folder = type === "HARD" ? "hard-skills" : "soft-skills";
  const filePath = path.join(process.cwd(), "content", folder, slug, "course.json");
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as CourseBulkImportPayload;
  } catch {
    return null;
  }
}

export default async function LearnCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ courseSlug: string }>;
  searchParams: Promise<{ week?: string }>;
}) {
  const { courseSlug } = await params;
  const { week: weekParam } = await searchParams;
  const seedCourse = SEED_COURSES.find((c) => c.slug === courseSlug);
  if (!seedCourse) notFound();

  const content = loadCourseContent(seedCourse.slug, seedCourse.type);
  const selectedWeekNumber = Math.max(1, Number(weekParam) || 1);
  const activeWeek =
    content?.weeks.find((w) => w.weekNumber === selectedWeekNumber) ?? content?.weeks[0];

  return (
    <PortalShell
      role="STUDENT"
      title={seedCourse.title}
      subtitle="Low-bandwidth learning workspace — weekly lessons, downloadable PDF/PPTX packs, and auto-graded quizzes."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Week-by-Week Roadmap */}
        <div className="space-y-3 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Course Roadmap</CardTitle>
              <ProgressBar
                label="Completed weeks"
                value={content ? Math.round((selectedWeekNumber / content.weeks.length) * 100) : 0}
              />
            </CardHeader>
            <CardContent className="space-y-1.5">
              {(content?.weeks ?? []).map((w) => {
                const isSelected = w.weekNumber === activeWeek?.weekNumber;
                return (
                  <Link
                    key={w.weekNumber}
                    href={`/learn/${courseSlug}?week=${w.weekNumber}`}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-small transition-colors ${
                      isSelected
                        ? "border-brand-orange bg-brand-orange-soft font-semibold text-navy"
                        : "border-tint-mid bg-white text-slate-heading hover:bg-tint-soft"
                    }`}
                  >
                    <span className="truncate">
                      W{String(w.weekNumber).padStart(2, "0")}: {w.title}
                    </span>
                    <Badge variant={w.level === "BEGINNER" ? "orange" : "blue"}>
                      {w.level === "BEGINNER" ? "Beg" : "Int"}
                    </Badge>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Active Week Workspace */}
        <div className="space-y-6 lg:col-span-8">
          {activeWeek ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="navy">
                      Week {activeWeek.weekNumber} · {activeWeek.level}
                    </Badge>
                    {activeWeek.isCapstone ? <Badge variant="orange">Capstone Week</Badge> : null}
                  </div>
                  <CardTitle className="pt-1 text-h2">{activeWeek.title}</CardTitle>
                  <CardDescription>{activeWeek.summary}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-h4 text-navy">Learning Objectives</h3>
                    <ul className="mt-2 space-y-1.5 text-small text-slate-body">
                      {activeWeek.learningObjectives.map((obj) => (
                        <li key={obj} className="flex gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Offline Download Pack */}
                  <div className="rounded-md border border-tint-mid bg-tint-soft p-4">
                    <p className="text-small font-semibold text-navy">
                      Weekly Offline Materials (Low-Bandwidth Friendly)
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <a
                          href={`/content/materials/${courseSlug}/week-${String(
                            activeWeek.weekNumber
                          ).padStart(2, "0")}/week-${String(activeWeek.weekNumber).padStart(
                            2,
                            "0"
                          )}-guide.pdf`}
                          download
                        >
                          <FileText className="h-4 w-4" aria-hidden="true" />
                          Download Weekly PDF Guide
                        </a>
                      </Button>
                      {seedCourse.type === "HARD" ? (
                        <Button size="sm" variant="outline" asChild>
                          <a
                            href={`/content/materials/${courseSlug}/week-${String(
                              activeWeek.weekNumber
                            ).padStart(2, "0")}/week-${String(activeWeek.weekNumber).padStart(
                              2,
                              "0"
                            )}-slides.pptx`}
                            download
                          >
                            <Presentation className="h-4 w-4" aria-hidden="true" />
                            Download Slide Deck (PPTX)
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Lessons */}
              <div className="space-y-3">
                <h2 className="text-h3 text-navy">Lessons</h2>
                {activeWeek.lessons.map((lesson, idx) => (
                  <Card key={lesson.title}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-brand-blue">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Lesson {idx + 1} ·{" "}
                          {lesson.type}
                        </span>
                        <span className="tabular-nums text-caption text-slate-muted">
                          {lesson.durationMinutes ?? 15} mins
                        </span>
                      </div>
                      <CardTitle>{lesson.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-small text-slate-body">
                      <p>{lesson.content}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Hands-On Practice & Graded Assignment */}
              <Card surface="tinted">
                <CardHeader>
                  <CardTitle>Hands-On Practice: {activeWeek.practiceTask.title}</CardTitle>
                  <CardDescription>Tool: {activeWeek.practiceTask.tool}</CardDescription>
                </CardHeader>
                <CardContent className="text-small text-slate-body">
                  {activeWeek.practiceTask.instructions}
                </CardContent>
              </Card>

              {activeWeek.assignment ? (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="orange">Graded Assignment</Badge>
                      <span className="tabular-nums text-caption font-semibold text-navy">
                        Max Score: {activeWeek.assignment.maxScore}
                      </span>
                    </div>
                    <CardTitle className="pt-1">{activeWeek.assignment.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-small text-slate-body">
                    <p>{activeWeek.assignment.instructions}</p>
                    <div className="rounded-md border border-tint-mid bg-tint-soft p-3">
                      <p className="font-semibold text-navy">Grading Rubric</p>
                      <ul className="mt-1.5 space-y-1">
                        {activeWeek.assignment.rubric.map((r) => (
                          <li key={r.criterion} className="flex justify-between gap-2 text-caption">
                            <span>
                              <strong>{r.criterion}:</strong> {r.description}
                            </span>
                            <span className="tabular-nums font-semibold text-navy">
                              {r.points} pts
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button variant="primary" size="sm">
                      <Download className="h-4 w-4" aria-hidden="true" /> Submit Assignment
                    </Button>
                  </CardContent>
                </Card>
              ) : null}

              {/* Auto-Graded Weekly Quiz */}
              <QuizRunner weekNumber={activeWeek.weekNumber} questions={activeWeek.quiz} />
            </>
          ) : (
            <Card>
              <CardContent className="p-6 text-small text-slate-muted">
                Curriculum data is loading. Run curriculum import to populate weeks.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
