"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Download,
  Layers,
  X,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SEED_CATEGORIES, SEED_COURSES } from "@/lib/db/seed-data";
import { formatNgnFromKobo } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const ONBOARDING_STEPS = [
  {
    step: "Step 1",
    title: "Choose a track below",
    detail:
      "Start with any of the 8 free soft-skill courses right now, or select a 12-week hard-skill course (Beginner Weeks 1–6).",
    icon: BookOpen,
  },
  {
    step: "Step 2",
    title: "Learn weekly & download packs",
    detail:
      "Every week gives you focused lessons, a downloadable PDF study guide, PowerPoint slides, and an auto-graded quiz.",
    icon: Download,
  },
  {
    step: "Step 3",
    title: "Get graded & earn a certificate",
    detail:
      "Hard-skill students are paired with an instructor after Paystack verification and earn a publicly verifiable PDF certificate.",
    icon: Award,
  },
];

export function StudentDashboardOnboarding({
  studentFirstName,
  showWelcomeBanner,
}: {
  studentFirstName?: string;
  showWelcomeBanner: boolean;
}) {
  const [dismissed, setDismissed] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"HARD" | "SOFT">("HARD");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const hardCategories = React.useMemo(
    () => SEED_CATEGORIES.filter((c) => c.courseType === "HARD"),
    []
  );

  const visibleCourses = React.useMemo(() => {
    return SEED_COURSES.filter((c) => {
      if (c.type !== activeTab) return false;
      if (
        activeTab === "HARD" &&
        selectedCategory !== "all" &&
        c.categorySlug !== selectedCategory
      ) {
        return false;
      }
      return true;
    });
  }, [activeTab, selectedCategory]);

  return (
    <div className="space-y-8">
      {/* Interactive Welcome & Onboarding Guide */}
      {!dismissed ? (
        <Card surface="navy" className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1.5">
              <Badge variant="orange">
                {showWelcomeBanner ? "Welcome to Buckle Up Academy" : "Quick Start Guide"}
              </Badge>
              <CardTitle className="pt-1 text-h2 text-white">
                {studentFirstName
                  ? `Welcome, ${studentFirstName} — here is how to get started`
                  : "Welcome — here is how Buckle Up Academy works"}
              </CardTitle>
              <CardDescription className="text-tint-mid">
                Follow these 3 simple steps to begin learning today. You can dismiss this guide
                anytime.
              </CardDescription>
            </div>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss onboarding guide"
              className="rounded-md p-1.5 text-tint-mid transition-colors hover:bg-navy-light hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-3">
            {ONBOARDING_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-md border border-navy-muted bg-navy-light p-4"
                >
                  <div className="flex items-center gap-2 text-brand-orange-light">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="text-caption font-semibold uppercase">{item.step}</span>
                  </div>
                  <p className="mt-2 text-small font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-caption leading-relaxed text-tint-mid">{item.detail}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      {/* Courses Ready to Enroll / Purchase */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-h2 text-navy">Courses Available for You</h2>
            <p className="text-small text-slate-muted">
              Enroll free in a soft skill or choose a 12-week hard-skill level to purchase via
              Paystack.
            </p>
          </div>

          <div className="inline-flex rounded-md border border-tint-mid bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab("HARD")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-small font-semibold transition-colors",
                activeTab === "HARD" ? "bg-navy text-white" : "text-slate-heading hover:text-navy"
              )}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              Hard Skills (10)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("SOFT")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-small font-semibold transition-colors",
                activeTab === "SOFT" ? "bg-navy text-white" : "text-slate-heading hover:text-navy"
              )}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Free Soft Skills (8)
            </button>
          </div>
        </div>

        {activeTab === "HARD" ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-md border px-3 py-1 text-caption font-semibold transition-colors",
                selectedCategory === "all"
                  ? "border-brand-orange bg-brand-orange-soft text-navy"
                  : "border-tint-mid bg-white text-slate-heading hover:border-brand-blue"
              )}
            >
              All Hard Skills
            </button>
            {hardCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "rounded-md border px-3 py-1 text-caption font-semibold transition-colors",
                  selectedCategory === cat.slug
                    ? "border-brand-orange bg-brand-orange-soft text-navy"
                    : "border-tint-mid bg-white text-slate-heading hover:border-brand-blue"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        ) : null}

        {feedback ? <Alert variant="success">{feedback}</Alert> : null}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleCourses.map((course) => {
            const isSoft = course.type === "SOFT";
            const beginner = course.levels.find((l) => l.level === "BEGINNER");
            return (
              <Card
                key={course.slug}
                className="flex flex-col justify-between transition-colors hover:border-brand-blue"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={isSoft ? "success" : "orange"}>
                      {isSoft ? "Free · Instant Access" : "Beginner (W1–6)"}
                    </Badge>
                    <span className="text-caption tabular-nums text-slate-muted">
                      {course.durationWeeks} {course.durationWeeks === 1 ? "Week" : "Weeks"}
                    </span>
                  </div>
                  <CardTitle className="pt-2">{course.title}</CardTitle>
                  <CardDescription>{course.subtitle}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <div>
                    <p className="text-caption text-slate-muted">
                      {isSoft ? "Self-paced" : "Beginner tuition"}
                    </p>
                    <p className="text-h4 tabular-nums text-navy">
                      {formatNgnFromKobo(beginner?.priceKobo ?? 0)}
                    </p>
                  </div>
                  {isSoft ? (
                    <Button
                      asChild
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setFeedback(`Opening ${course.title} — free self-paced lessons ready!`)
                      }
                    >
                      <Link href={`/learn/${course.slug}`}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Start Free
                      </Link>
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="primary">
                      <Link href={`/catalog/${course.slug}`}>
                        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        View &amp; Buy
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
