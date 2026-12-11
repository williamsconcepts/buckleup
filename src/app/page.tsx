import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import {
  InteractiveCourseExplorer,
  InteractiveFaq,
  InteractiveJourneyAndEstimator,
} from "@/components/home/interactive-home";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PLATFORM_METRICS = [
  { value: "10", label: "12-Week Hard-Skill Tracks" },
  { value: "8", label: "Free Soft-Skill Courses" },
  { value: "248", label: "Downloadable PDFs & Slide Decks" },
  { value: "NGN", label: "Pay Per Level via Paystack" },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />

      <main className="flex-1">
        {/* Clean Navy Hero — Purposeful, Restrained, Action-Oriented */}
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
                  <Link href="/register">
                    Start Learning Free <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-tint-strong bg-navy-light text-white hover:bg-navy-muted hover:text-white"
                >
                  <Link href="/catalog">Browse Full Catalog</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-navy-muted bg-navy-light p-6 lg:col-span-5">
              <h2 className="text-h4 text-white">What Comes With Every Hard-Skill Track</h2>
              <ul className="mt-4 space-y-3 text-small text-tint-mid">
                <li className="flex gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-white">Beginner (Weeks 1–6)</strong> assumes zero prior
                    experience using free browser-based tools.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-white">Intermediate (Weeks 7–12)</strong> culminates in
                    a portfolio-ready Week 12 Capstone Project.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Download
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-white">Offline study packs:</strong> weekly PDF guides
                    and 10–15 slide PowerPoint decks.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Verified certificates:</strong> public
                    verification link on level completion.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Crisp Metrics Strip */}
          <div className="container mt-12 border-t border-navy-muted pt-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {PLATFORM_METRICS.map((m) => (
                <div key={m.label}>
                  <p className="text-h1 tabular-nums text-brand-orange-light">{m.value}</p>
                  <p className="mt-0.5 text-caption text-tint-mid">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Course Explorer (Live Category Tabs + Search + Price Level Toggle) */}
        <InteractiveCourseExplorer />

        {/* Interactive 3-Stage Learning Journey + NGN Tuition & Deliverable Estimator */}
        <InteractiveJourneyAndEstimator />

        {/* Interactive FAQ Accordion */}
        <InteractiveFaq />

        {/* Bottom CTA Band */}
        <section className="border-t border-tint-mid bg-tint-soft py-10">
          <div className="container flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 shrink-0 text-brand-blue" aria-hidden="true" />
              <div>
                <p className="text-h4 text-navy">Ready to start Week 1?</p>
                <p className="text-small text-slate-muted">
                  Create your free student account in under a minute—enroll in any soft skill
                  immediately or choose a 12-week technical track.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild variant="primary">
                <Link href="/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
