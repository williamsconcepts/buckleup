import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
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

export default function HomePage() {
  const featuredHard = SEED_COURSES.filter((c) => c.type === "HARD").slice(0, 6);
  const featuredSoft = SEED_COURSES.filter((c) => c.type === "SOFT").slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />

      <main className="flex-1">
        {/* Clean Navy Hero — No gradients, no blobs, real specific copy */}
        <section className="border-b border-navy-light bg-navy py-14 text-white lg:py-20">
          <div className="container grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <Badge variant="orange">Open Enrollment — Beginner to Intermediate</Badge>
              <h1 className="text-display text-white">
                Learn practical tech and career skills, one structured week at a time.
              </h1>
              <p className="max-w-2xl text-body text-tint-mid">
                Start immediately with free 1–2 week soft-skill courses, or enroll in 12-week
                instructor-guided hard-skill tracks in Web Development, Data &amp; Databases, Cloud,
                and AI. Built to run smoothly on Android phones and mobile data.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg" variant="primary">
                  <Link href="/catalog">
                    Explore Course Catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-tint-strong bg-navy-light text-white hover:bg-navy-muted hover:text-white"
                >
                  <Link href="/catalog?type=SOFT">Start a Free Soft-Skill Course</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-navy-muted bg-navy-light p-6 lg:col-span-5">
              <h2 className="text-h4 text-white">How Buckle Up Academy Works</h2>
              <ul className="mt-4 space-y-3 text-small text-tint-mid">
                <li className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Beginner (Weeks 1–6)</strong> assumes zero prior
                    experience and uses free browser-based tools.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Intermediate (Weeks 7–12)</strong> builds
                    job-ready depth ending in a graded Week 12 capstone.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Download className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Offline study packs:</strong> every week ships
                    with a downloadable PDF guide and PowerPoint deck.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Pay per level in NGN:</strong> pay via Paystack
                    for Beginner first, then upgrade to Intermediate when ready.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Category Strip */}
        <section className="border-b border-tint-mid bg-tint-soft py-8">
          <div className="container">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SEED_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/catalog?category=${cat.slug}`}
                  className="rounded-md border border-tint-mid bg-white p-4 transition-colors hover:border-brand-blue"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-small font-semibold text-navy">{cat.name}</span>
                    <Badge variant={cat.courseType === "SOFT" ? "success" : "blue"}>
                      {cat.courseType === "SOFT" ? "Free" : "12 Wks"}
                    </Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-caption text-slate-muted">
                    {cat.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Hard Skills Preview */}
        <section className="container py-12">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-brand-blue">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span className="text-caption font-semibold uppercase">Paid 12-Week Tracks</span>
              </div>
              <h2 className="mt-1 text-h2 text-navy">Hard-Skill Courses</h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/catalog?type=HARD">View All 10 Hard-Skill Courses</Link>
            </Button>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredHard.map((course) => {
              const beginner = course.levels.find((l) => l.level === "BEGINNER");
              return (
                <Card key={course.slug} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="navy">12 Weeks</Badge>
                      <span className="text-caption text-slate-muted">Beginner &amp; Intermediate</span>
                    </div>
                    <CardTitle className="pt-2">{course.title}</CardTitle>
                    <CardDescription>{course.subtitle}</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <div>
                      <p className="text-caption text-slate-muted">Beginner starts at</p>
                      <p className="tabular-nums text-h4 text-navy">
                        {formatNgnFromKobo(beginner?.priceKobo ?? 3500000)}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="primary">
                      <Link href={`/catalog/${course.slug}`}>View Syllabus</Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Free Soft Skills Preview */}
        <section className="border-t border-tint-mid bg-tint-soft py-12">
          <div className="container">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 text-success-text">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span className="text-caption font-semibold uppercase">Always Free &amp; Self-Paced</span>
                </div>
                <h2 className="mt-1 text-h2 text-navy">Soft-Skill Short Courses (1–2 Weeks)</h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/catalog?type=SOFT">View All 8 Free Courses</Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredSoft.map((course) => (
                <Card key={course.slug} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="success">Free</Badge>
                      <span className="tabular-nums text-caption text-slate-muted">
                        {course.durationWeeks} {course.durationWeeks === 1 ? "Week" : "Weeks"}
                      </span>
                    </div>
                    <CardTitle className="pt-2">{course.title}</CardTitle>
                    <CardDescription>{course.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild size="sm" variant="secondary" className="w-full">
                      <Link href={`/catalog/${course.slug}`}>Enroll Free</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Bar */}
        <section className="border-t border-tint-mid bg-white py-10">
          <div className="container flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-brand-blue" aria-hidden="true" />
              <div>
                <p className="text-h4 text-navy">Verifiable Certificates &amp; Instructor Feedback</p>
                <p className="text-small text-slate-muted">
                  Every paid level pairs you with a dedicated instructor and issues a public
                  verification link on completion.
                </p>
              </div>
            </div>
            <Button asChild variant="primary">
              <Link href="/register">Create Free Student Account</Link>
            </Button>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
