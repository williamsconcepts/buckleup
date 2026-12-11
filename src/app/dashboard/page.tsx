import Link from "next/link";
import { ArrowRight, Calendar, Download, Lock } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-shell";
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
import { ProgressBar } from "@/components/ui/progress";

const ENROLLED_SAMPLE = [
  {
    slug: "javascript",
    title: "JavaScript — Beginner (Weeks 1–6)",
    type: "HARD" as const,
    progress: 50,
    currentWeek: 3,
    instructor: "Chidi Okonkwo",
    nextDeadline: "Week 3 DOM Exercise · Due Friday 11:59 PM WAT",
  },
  {
    slug: "time-management",
    title: "Time Management (Free Self-Paced)",
    type: "SOFT" as const,
    progress: 100,
    currentWeek: 1,
    instructor: "Self-paced",
    nextDeadline: "Completed — Certificate ready",
  },
];

export default function StudentDashboardPage() {
  return (
    <PortalShell
      role="STUDENT"
      title="My Learning Dashboard"
      subtitle="Resume your active weeks, download offline study packs, and track assignment deadlines."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {ENROLLED_SAMPLE.map((item) => (
          <Card key={item.slug} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant={item.type === "SOFT" ? "success" : "orange"}>
                  {item.type === "SOFT" ? "Free Soft Skill" : `Week ${item.currentWeek} of 6`}
                </Badge>
                <span className="text-caption text-slate-muted">Instructor: {item.instructor}</span>
              </div>
              <CardTitle className="pt-2">{item.title}</CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {item.nextDeadline}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressBar label="Level completion" value={item.progress} />
            </CardContent>
            <CardFooter>
              <Button asChild size="sm" variant="outline">
                <Link href={`/learn/${item.slug}`}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Study Pack
                </Link>
              </Button>
              <Button asChild size="sm" variant="primary">
                <Link href={`/learn/${item.slug}`}>
                  Resume Week {item.currentWeek} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card surface="tinted">
        <CardHeader>
          <div className="flex items-center gap-2 text-navy">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <CardTitle>Upgrade to Intermediate (Weeks 7–12)</CardTitle>
          </div>
          <CardDescription>
            Hard-skill Intermediate tracks unlock after verified Paystack payment (and Beginner
            completion). Previously paid levels always remain accessible at the price you paid.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="secondary" size="sm">
            <Link href="/catalog?type=HARD">Explore Hard-Skill Tracks</Link>
          </Button>
        </CardContent>
      </Card>
    </PortalShell>
  );
}
