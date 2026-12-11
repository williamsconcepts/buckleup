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
import { SEED_CATEGORIES } from "@/lib/db/seed-data";
import { formatNgnFromKobo } from "@/lib/utils/format";

export default function AdminPricingPage() {
  const hardCategories = SEED_CATEGORIES.filter((c) => c.courseType === "HARD");

  return (
    <PortalShell
      role="ADMIN"
      title="Price Rules & Approval Queue"
      subtitle="Set min/max allowed NGN ranges per category or course level and review pending instructor price updates."
    >
      <Card>
        <CardHeader>
          <CardTitle>Category Price Guardrails (NGN)</CardTitle>
          <CardDescription>
            Enforced strictly on the server for all instructor price edits. Soft Skills are locked
            at ₦0 (Free).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Minimum Fee</TableHead>
                <TableHead className="text-right">Maximum Fee</TableHead>
                <TableHead>Instructor Approval</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hardCategories.map((cat) => (
                <TableRow key={cat.slug}>
                  <TableCell className="font-semibold text-navy">{cat.name}</TableCell>
                  <TableCell numeric>
                    {formatNgnFromKobo(cat.defaultPriceRule?.minPriceKobo ?? 1500000)}
                  </TableCell>
                  <TableCell numeric>
                    {formatNgnFromKobo(cat.defaultPriceRule?.maxPriceKobo ?? 10000000)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="blue">Configurable per rule</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pending Instructor Price Approvals</CardTitle>
          <CardDescription>
            When &quot;Require Admin Approval&quot; is toggled on, instructor changes wait here
            before taking effect for new enrollments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Level</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead className="text-right">Current</TableHead>
                <TableHead className="text-right">Proposed</TableHead>
                <TableHead className="text-right">Review</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-semibold text-navy">
                  Python for Data — Intermediate
                </TableCell>
                <TableCell>chidi@buckleupacademy.org</TableCell>
                <TableCell numeric>{formatNgnFromKobo(4500000)}</TableCell>
                <TableCell numeric className="font-semibold text-brand-orange-accessible">
                  {formatNgnFromKobo(5000000)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="primary">
                      Approve
                    </Button>
                    <Button size="sm" variant="outline">
                      Reject
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PortalShell>
  );
}
