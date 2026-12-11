"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Layers,
  Presentation,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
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
import { Input, Select } from "@/components/ui/input";
import { StateBlock } from "@/components/ui/state-block";
import { SEED_CATEGORIES, SEED_COURSES } from "@/lib/db/seed-data";
import { formatNgnFromKobo } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function InteractiveCourseExplorer() {
  const [activeCategory, setActiveCategory] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const [showIntermediatePrice, setShowIntermediatePrice] = React.useState(false);

  const categoryMap = React.useMemo(
    () => new Map(SEED_CATEGORIES.map((c) => [c.slug, c.name])),
    []
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_COURSES.filter((course) => {
      if (activeCategory !== "all" && course.categorySlug !== activeCategory) {
        return false;
      }
      if (
        q &&
        !course.title.toLowerCase().includes(q) &&
        !course.subtitle.toLowerCase().includes(q) &&
        !course.overview.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeCategory, query]);

  return (
    <section className="container py-14" aria-labelledby="explorer-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-1">
          <p className="text-caption font-semibold uppercase tracking-wider text-brand-blue">
            Interactive Course Explorer
          </p>
          <h2 id="explorer-heading" className="text-h2 text-navy">
            Explore all 18 tracks without leaving this page
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-tint-mid bg-tint-soft p-1 text-caption">
          <button
            type="button"
            onClick={() => setShowIntermediatePrice(false)}
            className={cn(
              "rounded px-3 py-1.5 font-semibold transition-colors",
              !showIntermediatePrice ? "bg-navy text-white" : "text-slate-heading hover:text-navy"
            )}
          >
            Beginner (W1–6)
          </button>
          <button
            type="button"
            onClick={() => setShowIntermediatePrice(true)}
            className={cn(
              "rounded px-3 py-1.5 font-semibold transition-colors",
              showIntermediatePrice ? "bg-navy text-white" : "text-slate-heading hover:text-navy"
            )}
          >
            Intermediate (W7–12)
          </button>
        </div>
      </div>

      {/* Category Filter Pills + Live Search */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Course categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={cn(
              "rounded-md border px-3 py-1.5 text-small font-medium transition-colors",
              activeCategory === "all"
                ? "border-navy bg-navy text-white"
                : "border-tint-mid bg-white text-slate-heading hover:border-brand-blue hover:text-navy"
            )}
          >
            All ({SEED_COURSES.length})
          </button>
          {SEED_CATEGORIES.map((cat) => {
            const count = SEED_COURSES.filter((c) => c.categorySlug === cat.slug).length;
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.slug)}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-small font-medium transition-colors",
                  active
                    ? "border-navy bg-navy text-white"
                    : "border-tint-mid bg-white text-slate-heading hover:border-brand-blue hover:text-navy"
                )}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by keyword (SQL, AI, CV...)"
            aria-label="Filter courses by keyword"
            className="pl-9"
          />
        </div>
      </div>

      {/* Live Filtered Grid */}
      <div className="mt-6">
        {filtered.length === 0 ? (
          <StateBlock
            variant="empty"
            title="No matching courses found"
            description="Try a different keyword or switch back to All categories."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setActiveCategory("all");
                  setQuery("");
                }}
              >
                Reset Filter
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const isSoft = course.type === "SOFT";
              const targetTier = showIntermediatePrice ? "INTERMEDIATE" : "BEGINNER";
              const lvl = course.levels.find((l) => l.level === targetTier) ?? course.levels[0];

              return (
                <Card
                  key={course.slug}
                  className="flex flex-col justify-between transition-colors hover:border-brand-blue"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={isSoft ? "success" : "navy"}>
                        {isSoft
                          ? "Free Soft Skill"
                          : (categoryMap.get(course.categorySlug) ?? "Hard Skill")}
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
                        {isSoft
                          ? "Instant enrollment"
                          : showIntermediatePrice
                            ? "Intermediate (W7–12)"
                            : "Beginner (W1–6)"}
                      </p>
                      <p className="text-h4 tabular-nums text-navy">
                        {formatNgnFromKobo(lvl?.priceKobo ?? 0)}
                      </p>
                    </div>
                    <Button asChild size="sm" variant={isSoft ? "secondary" : "primary"}>
                      <Link href={`/catalog/${course.slug}`}>
                        {isSoft ? "Start Free" : "View Track"}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

const JOURNEY_STAGES = [
  {
    id: "soft",
    label: "1. Free Soft Skills",
    duration: "1–2 Weeks · ₦0",
    heading: "Build career habits immediately—no card required",
    description:
      "Enroll in one click in Personal Development, Time Management, Financial Literacy, Leadership, or Personal Branding. Every course includes short lessons, curated external resources, a reflection exercise, quiz, and a 1-page PDF summary.",
    bullets: [
      "Instant free enrollment with your student account",
      "Self-paced 15-minute lessons built for mobile screens",
      "Downloadable 1-page PDF summary for offline revision",
    ],
  },
  {
    id: "beginner",
    label: "2. Beginner Track",
    duration: "Weeks 1–6 · Pay per level",
    heading: "Zero prior experience to confident fundamentals",
    description:
      "Start any hard-skill course from scratch using free browser-based tools (Google Colab, GitHub Codespaces, SQLite Online, Lovable). Once your Paystack payment is verified, you are paired with an instructor who reviews your weekly assignments.",
    bullets: [
      "6 weekly PDF study guides + 6 PowerPoint slide decks",
      "Weekly hands-on practice lab, graded assignment & rubric, and auto-graded quiz",
      "Dedicated instructor feedback and Week 6 Beginner Milestone project",
    ],
  },
  {
    id: "intermediate",
    label: "3. Intermediate + Capstone",
    duration: "Weeks 7–12 · Upgrade anytime",
    heading: "Real-world depth and a verified portfolio capstone",
    description:
      "Upgrade to Intermediate whenever you are ready. Weeks 7–12 dive into production workflows, culminating in a Week 12 Capstone Project and a publicly verifiable Buckle Up Academy PDF certificate.",
    bullets: [
      "6 advanced-practice PDF guides + 6 slide decks",
      "Week 12 Capstone Project graded against a 100-point rubric",
      "Public verification URL (/verify/ID) you can attach to LinkedIn and CVs",
    ],
  },
] as const;

export function InteractiveJourneyAndEstimator() {
  const hardCourses = React.useMemo(() => SEED_COURSES.filter((c) => c.type === "HARD"), []);
  const [activeStageId, setActiveStageId] =
    React.useState<(typeof JOURNEY_STAGES)[number]["id"]>("beginner");
  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    hardCourses[1]?.slug ?? "javascript"
  );
  const [includeIntermediate, setIncludeIntermediate] = React.useState(false);

  const stage = JOURNEY_STAGES.find((s) => s.id === activeStageId) ?? JOURNEY_STAGES[1];
  const selectedCourse = hardCourses.find((c) => c.slug === selectedSlug) ?? hardCourses[0]!;
  const beginnerKobo =
    selectedCourse.levels.find((l) => l.level === "BEGINNER")?.priceKobo ?? 3500000;
  const intermediateKobo =
    selectedCourse.levels.find((l) => l.level === "INTERMEDIATE")?.priceKobo ?? 4500000;
  const totalKobo = includeIntermediate ? beginnerKobo + intermediateKobo : beginnerKobo;
  const totalWeeks = includeIntermediate ? 12 : 6;

  return (
    <section className="border-y border-tint-mid bg-tint-soft py-14">
      <div className="container grid gap-8 lg:grid-cols-12">
        {/* Left: Interactive 3-Stage Stepper */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <p className="text-caption font-semibold uppercase tracking-wider text-brand-blue">
              Structured Progression
            </p>
            <h2 className="mt-1 text-h2 text-navy">How learners move from zero to job-ready</h2>
          </div>

          <div className="grid gap-2 sm:grid-cols-3" role="tablist" aria-label="Learning stages">
            {JOURNEY_STAGES.map((s) => {
              const active = s.id === activeStageId;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStageId(s.id)}
                  className={cn(
                    "rounded-md border p-3 text-left transition-colors",
                    active
                      ? "border-brand-orange bg-white ring-1 ring-brand-orange"
                      : "border-tint-mid bg-white/70 hover:border-brand-blue hover:bg-white"
                  )}
                >
                  <p className="text-small font-semibold text-navy">{s.label}</p>
                  <p className="mt-0.5 text-caption text-slate-muted">{s.duration}</p>
                </button>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-h3">{stage.heading}</CardTitle>
              <CardDescription className="text-body text-slate-body">
                {stage.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-small text-slate-body">
                {stage.bullets.map((b) => (
                  <li key={b} className="flex gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right: Interactive Tuition & Deliverables Estimator */}
        <Card surface="navy" className="flex flex-col justify-between lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-orange-light">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span className="text-caption font-semibold uppercase">
                Track Fee &amp; Study Pack Estimator
              </span>
            </div>
            <CardTitle className="pt-1 text-white">Plan your NGN tuition</CardTitle>
            <CardDescription className="text-tint-mid">
              You only pay for one level at a time—no hidden subscriptions.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="est-course"
                className="block text-caption font-semibold text-tint-mid"
              >
                Choose a hard-skill track
              </label>
              <Select
                id="est-course"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="border-navy-muted bg-navy-light text-white"
              >
                {hardCourses.map((c) => (
                  <option key={c.slug} value={c.slug} className="bg-navy text-white">
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIncludeIntermediate(false)}
                className={cn(
                  "rounded-md border px-3 py-2 text-left text-caption transition-colors",
                  !includeIntermediate
                    ? "border-brand-orange bg-navy text-white"
                    : "border-navy-muted bg-navy-light text-tint-mid hover:text-white"
                )}
              >
                <p className="font-semibold">Beginner Only</p>
                <p className="tabular-nums opacity-80">Weeks 1–6</p>
              </button>
              <button
                type="button"
                onClick={() => setIncludeIntermediate(true)}
                className={cn(
                  "rounded-md border px-3 py-2 text-left text-caption transition-colors",
                  includeIntermediate
                    ? "border-brand-orange bg-navy text-white"
                    : "border-navy-muted bg-navy-light text-tint-mid hover:text-white"
                )}
              >
                <p className="font-semibold">Full 12 Weeks</p>
                <p className="tabular-nums opacity-80">Beginner + Interm.</p>
              </button>
            </div>

            <div className="rounded-md border border-navy-muted bg-navy p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-small text-tint-mid">Estimated total</span>
                <span className="text-h1 tabular-nums text-brand-orange-light">
                  {formatNgnFromKobo(totalKobo)}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-navy-muted pt-3 text-caption text-tint-mid">
                <span className="flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                  <span className="tabular-nums">{totalWeeks} PDFs</span>
                </span>
                <span className="flex items-center gap-1">
                  <Presentation className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                  <span className="tabular-nums">{totalWeeks} Decks</span>
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />1 Instructor
                </span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="border-navy-muted">
            <Button asChild variant="primary" size="lg" className="w-full">
              <Link href={`/catalog/${selectedCourse.slug}`}>
                Inspect {selectedCourse.title} Syllabus
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "Can I take courses on my phone or tablet without an expensive laptop?",
    a: "Yes. Every hard-skill course uses free browser-based tools (Google Colab, GitHub Codespaces, SQLite Online, Tableau Public, Excel for the Web, Lovable) and lightweight downloadable PDF guides and PowerPoint decks designed for mobile data.",
  },
  {
    q: "Do I have to pay for all 12 weeks upfront?",
    a: "No. Each level is purchased separately via Paystack in Naira (NGN). You can start with Beginner (Weeks 1–6) and upgrade to Intermediate (Weeks 7–12) later. Soft-skill courses are 100% free forever.",
  },
  {
    q: "What happens if a course price changes after I enroll?",
    a: "Your enrollment locks in the price you paid. Future price changes apply only to new purchases—existing students are never charged again or downgraded.",
  },
  {
    q: "How do employers verify my Buckle Up Academy certificate?",
    a: "Every completed level issues a downloadable PDF certificate with a unique verification code (e.g. BUA-2026-XXXXXXXX) and a public verification link anyone can check online.",
  },
];

export function InteractiveFaq() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  return (
    <section className="container max-w-4xl py-14" aria-labelledby="faq-heading">
      <div className="mb-6 space-y-1 text-center">
        <p className="text-caption font-semibold uppercase tracking-wider text-brand-blue">
          Common Questions
        </p>
        <h2 id="faq-heading" className="text-h2 text-navy">
          Everything you need to know before enrolling
        </h2>
      </div>

      <div className="divide-y divide-tint-mid rounded-lg border border-tint-mid bg-white">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-body font-semibold text-navy transition-colors hover:bg-tint-soft"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-slate-heading transition-transform",
                    isOpen && "rotate-180 text-brand-orange-accessible"
                  )}
                  aria-hidden="true"
                />
              </button>
              {isOpen ? (
                <div className="px-5 pb-4 text-small leading-relaxed text-slate-body">{item.a}</div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-caption text-slate-muted">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-4 w-4 text-brand-blue" aria-hidden="true" /> 18 Complete Courses
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Download className="h-4 w-4 text-brand-blue" aria-hidden="true" /> 128 PDFs &amp; 120
          Slide Decks
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-brand-blue" aria-hidden="true" /> Pay Per Level in NGN
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Award className="h-4 w-4 text-brand-blue" aria-hidden="true" /> Verifiable Certificates
        </span>
      </div>
    </section>
  );
}
