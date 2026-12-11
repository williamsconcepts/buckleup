import Link from "next/link";
import { PortalShell } from "@/components/layout/portal-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const SUBMISSION_QUEUE = [
  {
    student: "Chinedu Okafor",
    course: "JavaScript — Beginner",
    assignment: "Week 3: Interactive Budget Calculator",
    submitted: "2 hours ago",
    status: "SUBMITTED",
  },
  {
    student: "Zainab Musa",
    course: "SQL — Beginner",
    assignment: "Week 4: Multi-Table Sales Joins",
    submitted: "5 hours ago",
    status: "UNDER_REVIEW",
  },
  {
    student: "Tunde Balogun",
    course: "JavaScript — Intermediate",
    assignment: "Week 12 Capstone: SME Inventory App",
    submitted: "Yesterday",
    status: "RESUBMIT_REQUESTED",
  },
];

export default function InstructorDashboardPage() {
  return (
    <PortalShell
      role="INSTRUCTOR"
      title="Instructor Workspace"
      subtitle="Review student submissions, provide grading feedback, and manage pricing for your assigned course levels."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Assigned Students</CardDescription>
            <CardTitle className="text-h1 tabular-nums">42</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Pending Submissions</CardDescription>
            <CardTitle className="text-h1 tabular-nums text-brand-orange-accessible">7</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Assigned Course Levels</CardDescription>
            <CardTitle className="text-h1 tabular-nums">3</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Submission Grading Queue</CardTitle>
            <CardDescription>
              Scoped strictly to students assigned to your cohorts (server-enforced IDOR guard).
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/instructor/pricing">Manage Level Pricing</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course Level</TableHead>
                <TableHead>Assignment</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SUBMISSION_QUEUE.map((sub) => (
                <TableRow key={`${sub.student}-${sub.assignment}`}>
                  <TableCell className="font-semibold text-navy">{sub.student}</TableCell>
                  <TableCell>{sub.course}</TableCell>
                  <TableCell>{sub.assignment}</TableCell>
                  <TableCell>{sub.submitted}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        sub.status === "RESUBMIT_REQUESTED"
                          ? "warning"
                          : sub.status === "SUBMITTED"
                            ? "orange"
                            : "blue"
                      }
                    >
                      {sub.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="primary">
                      Grade
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PortalShell>
  );
}
