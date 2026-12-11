import Link from "next/link";
import { ArrowRight, BookOpen, Download } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-shell";
import { StudentDashboardOnboarding } from "@/components/student/dashboard-onboarding";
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
import { requirePortalRole } from "@/lib/auth/portal-guard";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  // Enforce strict Student-only dashboard isolation (Instructors & Admins redirect to their own portal)
  const user = await requirePortalRole(["STUDENT"]);
  const params = await searchParams;
  const showWelcome = params.welcome === "1";

  let firstName: string | undefined;
  let enrolledItems: Array<{
    id: string;
    courseSlug: string;
    courseTitle: string;
    levelTitle: string;
    courseType: "SOFT" | "HARD";
    progressPercent: number;
  }> = [];

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        profile: { select: { firstName: true } },
        enrollments: {
          where: { status: { in: ["ACTIVE", "COMPLETED"] } },
          include: {
            courseLevel: {
              include: { course: { select: { slug: true, title: true, type: true } } },
            },
          },
          orderBy: { enrolledAt: "desc" },
        },
      },
    });
    firstName = dbUser?.profile?.firstName;
    enrolledItems = (dbUser?.enrollments ?? []).map((e) => ({
      id: e.id,
      courseSlug: e.courseLevel.course.slug,
      courseTitle: e.courseLevel.course.title,
      levelTitle: e.courseLevel.title,
      courseType: e.courseLevel.course.type,
      progressPercent: e.progressPercent,
    }));
  } catch {
    // Graceful fallback when DB is unreachable
  }

  return (
    <PortalShell
      role="STUDENT"
      title={firstName ? `Welcome, ${firstName}` : "Student Dashboard"}
      subtitle="Your onboarding guide, active courses, downloadable study packs, and tracks ready to enroll."
    >
      {/* Active Enrolled Courses (when student has enrollments) */}
      {enrolledItems.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-h2 text-navy">My Active Courses</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {enrolledItems.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.courseType === "SOFT" ? "success" : "orange"}>
                      {item.courseType === "SOFT" ? "Free Soft Skill" : "Hard Skill"}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-caption text-slate-muted">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Active
                    </span>
                  </div>
                  <CardTitle className="pt-2">{item.courseTitle}</CardTitle>
                  <CardDescription>{item.levelTitle}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProgressBar label="Level completion" value={item.progressPercent} />
                </CardContent>
                <CardFooter>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/learn/${item.courseSlug}`}>
                      <Download className="h-4 w-4" aria-hidden="true" /> Study Pack
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="primary">
                    <Link href={`/learn/${item.courseSlug}`}>
                      Continue Learning <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {/* Onboarding Walkthrough + Live Course Catalog to Enroll or Purchase */}
      <StudentDashboardOnboarding
        studentFirstName={firstName}
        showWelcomeBanner={showWelcome || enrolledItems.length === 0}
      />
    </PortalShell>
  );
}
