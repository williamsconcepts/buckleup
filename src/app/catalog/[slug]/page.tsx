import fs from "fs";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, CheckCircle2, FileText, Lock, Presentation } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SEED_COURSES } from "@/lib/db/seed-data";
import { formatNgnFromKobo } from "@/lib/utils/format";
import type { CourseBulkImportPayload } from "@/services/bulk-import.service";

function loadCourseContentFromDisk(
  slug: string,
  type: "SOFT" | "HARD"
): CourseBulkImportPayload | null {
  const folder = type === "HARD" ? "hard-skills" : "soft-skills";
  const filePath = path.join(process.cwd(), "content", folder, slug, "course.json");
  if (!fs.existsSync(filePath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as CourseBulkImportPayload;
  } catch {
    return null;
  }
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seedCourse = SEED_COURSES.find((c) => c.slug === slug);
  if (!seedCourse) {
    notFound();
  }

  const content = loadCourseContentFromDisk(seedCourse.slug, seedCourse.type);
  const isSoft = seedCourse.type === "SOFT";
  const beginnerWeeks = content?.weeks.filter((w) => w.level === "BEGINNER") ?? [];
  const intermediateWeeks = content?.weeks.filter((w) => w.level === "INTERMEDIATE") ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />

      <section className="border-b border-navy-light bg-navy py-12 text-white">
        <div className="container grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isSoft ? "success" : "orange"}>
                {isSoft ? "Free Soft Skill" : "12-Week Hard Skill"}
              </Badge>
              <span className="text-caption tabular-nums text-tint-mid">
                {seedCourse.durationWeeks} {seedCourse.durationWeeks === 1 ? "Week" : "Weeks"}
              </span>
            </div>
            <h1 className="text-h1 text-white">{seedCourse.title}</h1>
            <p className="text-body text-tint-mid">{content?.overview ?? seedCourse.overview}</p>
            <p className="text-small text-tint-strong">
              <strong className="text-white">Prerequisites:</strong>{" "}
              {content?.prerequisites ?? "None — assumes zero prior experience."}
            </p>
          </div>

          <div className="space-y-3 rounded-lg border border-navy-muted bg-navy-light p-5 lg:col-span-4">
            <h2 className="text-h4 text-white">
              {isSoft ? "Instant Free Enrollment" : "Purchase by Level (NGN)"}
            </h2>
            {seedCourse.levels
              .filter((l) => l.isActive)
              .map((lvl) => (
                <div
                  key={lvl.level}
                  className="flex items-center justify-between rounded-md border border-navy-muted bg-navy p-3"
                >
                  <div>
                    <p className="text-small font-semibold text-white">{lvl.level}</p>
                    <p className="text-caption tabular-nums text-tint-mid">
                      Weeks {lvl.startWeek}–{lvl.endWeek}
                    </p>
                  </div>
                  <span className="text-h4 tabular-nums text-brand-orange-light">
                    {formatNgnFromKobo(lvl.priceKobo)}
                  </span>
                </div>
              ))}
            <Button asChild variant="primary" size="lg" className="w-full">
              <Link
                href={isSoft ? `/learn/${seedCourse.slug}` : `/register?course=${seedCourse.slug}`}
              >
                {isSoft ? "Enroll Free Now" : "Enroll & Pay via Paystack"}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <main className="container flex-1 space-y-10 py-10">
        {content?.targetOutcomes ? (
          <section className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>What You Will Build &amp; Achieve</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-small text-slate-body">
                  {content.targetOutcomes.map((item) => (
                    <li key={item} className="flex gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card surface="tinted">
              <CardHeader>
                <CardTitle>Free Browser-Based Tools</CardTitle>
                <CardDescription>
                  No expensive laptop required — practice directly on a tablet or low-end laptop.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {content.toolsRequired.map((tool) => (
                  <Badge key={tool} variant="blue">
                    {tool}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </section>
        ) : null}

        {/* Beginner Track Outline */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-tint-mid pb-2">
            <h2 className="text-h2 text-navy">
              {isSoft ? "Course Outline (Self-Paced)" : "Beginner Track — Weeks 1 to 6"}
            </h2>
            <Badge variant={isSoft ? "success" : "orange"}>{isSoft ? "Free" : "Level 1"}</Badge>
          </div>

          <div className="space-y-3">
            {beginnerWeeks.map((week) => (
              <Card key={week.weekNumber}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle>
                      Week {week.weekNumber}: {week.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-caption text-slate-muted">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                        {week.lessons.length} lessons
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" /> PDF Guide
                      </span>
                      {!isSoft ? (
                        <span className="inline-flex items-center gap-1">
                          <Presentation className="h-3.5 w-3.5" aria-hidden="true" /> Slides
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <CardDescription>{week.summary}</CardDescription>
                </CardHeader>
                <CardContent className="text-small text-slate-body">
                  <p className="font-medium text-navy">Topics: {week.topics.join(" · ")}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Intermediate Track Outline */}
        {!isSoft ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-tint-mid pb-2">
              <h2 className="text-h2 text-navy">Intermediate Track — Weeks 7 to 12</h2>
              <Badge variant="blue">Level 2 + Week 12 Capstone</Badge>
            </div>

            <div className="space-y-3">
              {intermediateWeeks.map((week) => (
                <Card key={week.weekNumber} surface={week.isCapstone ? "tinted" : "white"}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle>
                        Week {week.weekNumber}: {week.title}
                      </CardTitle>
                      {week.isCapstone ? <Badge variant="orange">Capstone Project</Badge> : null}
                    </div>
                    <CardDescription>{week.summary}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-small text-slate-body">
                    <p className="font-medium text-navy">Topics: {week.topics.join(" · ")}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-tint-mid bg-tint-soft p-4 text-small text-slate-heading">
              <Lock className="h-4 w-4 text-navy" aria-hidden="true" />
              <span>
                <strong>Advanced Level:</strong> Reserved in the Buckle Up Academy curriculum
                roadmap and will open for graduates of Intermediate.
              </span>
            </div>
          </section>
        ) : null}
      </main>

      <PublicFooter />
    </div>
  );
}
