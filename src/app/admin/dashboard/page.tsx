import Link from "next/link";
import { Download, Plus } from "lucide-react";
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
import { SEED_COURSES } from "@/lib/db/seed-data";
import { formatNgnFromKobo } from "@/lib/utils/format";

export default function AdminDashboardPage() {
  const hardCount = SEED_COURSES.filter((c) => c.type === "HARD").length;
  const softCount = SEED_COURSES.filter((c) => c.type === "SOFT").length;

  return (
    <PortalShell
      role="ADMIN"
      title="Admin Console & Analytics"
      subtitle="Manage courses, pricing rules, instructor assignments, Paystack revenue, and security audit logs."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Catalog Courses</CardDescription>
            <CardTitle className="text-h1 tabular-nums">{SEED_COURSES.length}</CardTitle>
            <p className="text-caption text-slate-muted">
              {hardCount} Hard Skills · {softCount} Free Soft Skills
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Active Enrollments</CardDescription>
            <CardTitle className="text-h1 tabular-nums">1,284</CardTitle>
            <p className="text-caption text-success-text">Across 5 categories</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Verified Revenue (NGN)</CardDescription>
            <CardTitle className="text-h1 tabular-nums text-navy">
              {formatNgnFromKobo(1425000000)}
            </CardTitle>
            <p className="text-caption text-slate-muted">Paystack verified</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Pending Price Approvals</CardDescription>
            <CardTitle className="text-h1 tabular-nums text-brand-orange-accessible">2</CardTitle>
            <p className="text-caption text-slate-muted">Requires admin review</p>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="primary">
          <Link href="/admin/courses">
            <Plus className="h-4 w-4" aria-hidden="true" /> Open Course Builder &amp; Bulk Import
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/admin/pricing">Manage Price Rules &amp; Queue</Link>
        </Button>
        <Button asChild variant="outline">
          <a href="/api/admin/audit-logs/export">
            <Download className="h-4 w-4" aria-hidden="true" /> Export Audit Logs (CSV)
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Security &amp; Operations Audit Trail</CardTitle>
          <CardDescription>
            Immutable log of pricing edits, Paystack verifications, manual grants, and role changes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-caption text-navy">
                  PRICE_RULE_UPDATED
                </TableCell>
                <TableCell>Web Development Category</TableCell>
                <TableCell>admin@buckleupacademy.org</TableCell>
                <TableCell>
                  <Badge variant="blue">Logged</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-caption text-navy">PAYMENT_VERIFIED</TableCell>
                <TableCell>JavaScript — Beginner</TableCell>
                <TableCell>Paystack Webhook</TableCell>
                <TableCell>
                  <Badge variant="success">Verified</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PortalShell>
  );
}
