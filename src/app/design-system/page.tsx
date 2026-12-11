import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Download,
  FileText,
  GraduationCap,
  Search,
  ShieldCheck,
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
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StateBlock } from "@/components/ui/state-block";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ModalDemo } from "@/components/design-system/modal-demo";
import { BRAND_COLOR_TOKENS } from "@/lib/design/tokens";
import { formatNgnFromKobo, getContrastRatio } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Buckle Up Academy visual tokens, WCAG AA contrast checks, typography, spacing, and UI components.",
};

const SAMPLE_COURSES = [
  {
    course: "JavaScript",
    category: "Web Development",
    level: "Beginner (Weeks 1–6)",
    feeKobo: 3500000,
    students: 142,
    status: "Published",
  },
  {
    course: "Python for Data",
    category: "Data & Databases",
    level: "Intermediate (Weeks 7–12)",
    feeKobo: 4500000,
    students: 89,
    status: "Published",
  },
  {
    course: "Financial Literacy & Budgeting",
    category: "Soft Skills",
    level: "Self-paced (2 weeks)",
    feeKobo: 0,
    students: 618,
    status: "Free",
  },
];

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-navy-light bg-navy text-white">
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-orange text-navy">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-body font-bold tracking-tight text-white">
              Buckle Up Academy
            </span>
            <Badge variant="orange" className="ml-2">
              Design System v1
            </Badge>
          </div>
          <nav aria-label="Design system navigation" className="hidden items-center gap-6 md:flex">
            <a href="#tokens" className="text-small text-tint-mid hover:text-white">
              Tokens
            </a>
            <a href="#typography" className="text-small text-tint-mid hover:text-white">
              Typography
            </a>
            <a href="#components" className="text-small text-tint-mid hover:text-white">
              Components
            </a>
            <a href="#states" className="text-small text-tint-mid hover:text-white">
              States
            </a>
          </nav>
          <Button asChild size="sm" variant="primary">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </header>

      <section className="border-b border-tint-mid bg-tint-soft py-10">
        <div className="container max-w-5xl space-y-3">
          <p className="text-caption font-semibold uppercase tracking-wider text-brand-blue">
            UI Foundation &amp; Engineering Standards
          </p>
          <h1 className="text-h1 text-navy">Buckle Up Academy Design System</h1>
          <p className="max-w-2xl text-body text-slate-heading">
            Built for low-end Android phones, slow mobile data, and clear learning focus. Deep navy
            provides structure; brand orange is reserved strictly for primary actions and learning
            progress.
          </p>
        </div>
      </section>

      <main className="container max-w-5xl space-y-14 py-12">
        <section id="tokens" className="space-y-4">
          <div className="border-b border-tint-mid pb-3">
            <h2 className="text-h2 text-navy">1. Brand Color Tokens &amp; WCAG AA Contrast</h2>
            <p className="text-small text-slate-muted">
              Every pairing is checked for WCAG 2.1 AA compliance (4.5:1 for normal text). Primary
              orange buttons use Deep Navy text (7.3:1) instead of low-contrast white text.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_COLOR_TOKENS.map((token) => {
              const ratio = getContrastRatio(token.textHex, token.hex);
              const passesAA = ratio >= 4.5;
              return (
                <div
                  key={token.cssVar}
                  className="overflow-hidden rounded-lg border border-tint-mid bg-white"
                >
                  <div
                    className="flex h-20 items-end justify-between p-3"
                    style={{ backgroundColor: token.hex, color: token.textHex }}
                  >
                    <span className="text-small font-semibold">{token.name}</span>
                    <span className="tabular-nums rounded bg-black/15 px-1.5 py-0.5 text-caption font-medium">
                      {token.hex}
                    </span>
                  </div>
                  <div className="space-y-1.5 p-3">
                    <div className="flex items-center justify-between text-caption">
                      <code className="text-brand-blue">{token.cssVar}</code>
                      <span className="tabular-nums font-semibold text-navy">
                        {ratio}:1 {passesAA ? "AA" : "Graphical"}
                      </span>
                    </div>
                    <p className="text-caption text-slate-muted">{token.role}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="typography" className="space-y-4">
          <div className="border-b border-tint-mid pb-3">
            <h2 className="text-h2 text-navy">2. Typography Scale &amp; 4/8px Spacing Grid</h2>
            <p className="text-small text-slate-muted">
              Inter sans-serif across all surfaces, with{" "}
              <code className="text-brand-blue">tabular-nums</code> for NGN prices, percentages, and
              week numbers.
            </p>
          </div>

          <div className="divide-y divide-tint-mid rounded-lg border border-tint-mid bg-white">
            <div className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-baseline">
              <span className="text-display text-navy">Display 36px / 44px</span>
              <span className="text-caption text-slate-muted">Page hero titles</span>
            </div>
            <div className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-baseline">
              <span className="text-h1 text-navy">Heading 1 — 30px / 38px</span>
              <span className="text-caption text-slate-muted">Primary page headings</span>
            </div>
            <div className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-baseline">
              <span className="text-h2 text-navy">Heading 2 — 24px / 32px</span>
              <span className="text-caption text-slate-muted">Section headings</span>
            </div>
            <div className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-baseline">
              <span className="text-h3 text-slate-heading">Heading 3 — 20px / 28px</span>
              <span className="text-caption text-slate-muted">Module &amp; week titles</span>
            </div>
            <div className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-baseline">
              <span className="text-body text-slate-body">
                Body — 15px / 24px. Complete Week 3 SQL joins before Friday at 11:59 PM WAT.
              </span>
              <span className="text-caption text-slate-muted">Lesson &amp; paragraph text</span>
            </div>
            <div className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-baseline">
              <span className="tabular-nums text-h4 text-navy">
                ₦35,000 &nbsp;|&nbsp; ₦45,000 &nbsp;|&nbsp; Week 04 of 12 (33%)
              </span>
              <span className="text-caption text-slate-muted">Tabular numerals</span>
            </div>
          </div>
        </section>

        <section id="components" className="space-y-8">
          <div className="border-b border-tint-mid pb-3">
            <h2 className="text-h2 text-navy">3. Core UI Components</h2>
            <p className="text-small text-slate-muted">
              Consistent Lucide icons, restrained borders, and clear interactive feedback.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-h3 text-slate-heading">Buttons</h3>
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-tint-mid bg-white p-5">
              <Button variant="primary">
                Enroll Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="secondary">Instructor Dashboard</Button>
              <Button variant="blue">Download Week 1 PDF</Button>
              <Button variant="outline">View Syllabus</Button>
              <Button variant="ghost">Save Draft</Button>
              <Button variant="destructive">Archive Course</Button>
              <Button variant="primary" isLoading>
                Verifying Payment
              </Button>
              <Button variant="outline" disabled>
                Intermediate Locked
              </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-h3 text-slate-heading">Badges</h3>
              <div className="flex flex-wrap gap-2 rounded-lg border border-tint-mid bg-white p-5">
                <Badge variant="navy">Hard Skill</Badge>
                <Badge variant="success">Free — Soft Skill</Badge>
                <Badge variant="orange">Beginner (W1–6)</Badge>
                <Badge variant="blue">Intermediate (W7–12)</Badge>
                <Badge variant="warning">Pending Approval</Badge>
                <Badge variant="danger">Overdue</Badge>
                <Badge variant="neutral">Draft</Badge>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-h3 text-slate-heading">Progress Indicators</h3>
              <div className="space-y-4 rounded-lg border border-tint-mid bg-white p-5">
                <ProgressBar label="JavaScript — Beginner (Week 4 of 6)" value={67} />
                <ProgressBar label="Time Management — Soft Skill" value={100} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-h3 text-slate-heading">Form Controls</h3>
            <div className="grid gap-4 rounded-lg border border-tint-mid bg-white p-5 md:grid-cols-2">
              <FormField
                id="demo-search"
                label="Search courses"
                helperText="Search by skill, category, or tool (e.g. SQL, Excel, React)."
              >
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-muted"
                    aria-hidden="true"
                  />
                  <Input id="demo-search" placeholder="e.g. Python for Data" className="pl-9" />
                </div>
              </FormField>

              <FormField id="demo-category" label="Course category" required>
                <Select id="demo-category" defaultValue="web-dev">
                  <option value="web-dev">Web Development</option>
                  <option value="data">Data and Databases</option>
                  <option value="cloud">Cloud Computing</option>
                  <option value="ai">AI &amp; Prompt Engineering</option>
                </Select>
              </FormField>

              <FormField
                id="demo-price"
                label="Beginner level fee (NGN)"
                error="Price must be between ₦15,000 and ₦100,000 for Web Development."
                required
              >
                <Input
                  id="demo-price"
                  type="number"
                  defaultValue="5000"
                  hasError
                  aria-describedby="demo-price-error"
                />
              </FormField>

              <FormField
                id="demo-notes"
                label="Instructor feedback"
                helperText="Visible to the student immediately after grading."
              >
                <Textarea
                  id="demo-notes"
                  placeholder="Good structure on your responsive layout. Add alt text to the product images before resubmitting."
                />
              </FormField>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-h3 text-slate-heading">Cards</h3>
            <div className="grid gap-5 md:grid-cols-3">
              <Card surface="white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="navy">Hard Skill</Badge>
                    <span className="tabular-nums text-caption font-medium text-slate-muted">
                      12 Weeks
                    </span>
                  </div>
                  <CardTitle className="pt-2">SQL &amp; Relational Databases</CardTitle>
                  <CardDescription>
                    Beginner (W1–6) and Intermediate (W7–12). Practice with browser-based SQLite
                    &amp; PostgreSQL.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <span className="tabular-nums text-h4 text-navy">
                    {formatNgnFromKobo(3000000)}
                  </span>
                  <Button size="sm" variant="primary">
                    View Course
                  </Button>
                </CardFooter>
              </Card>

              <Card surface="tinted">
                <CardHeader>
                  <div className="flex items-center gap-2 text-brand-blue">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span className="text-caption font-semibold uppercase">Week 2 Materials</span>
                  </div>
                  <CardTitle className="pt-1">Offline Study Pack</CardTitle>
                  <CardDescription>
                    Lightweight downloads formatted for phones and tablets.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between rounded border border-tint-mid bg-white px-3 py-2 text-small">
                    <span>Week 02 Guide (PDF)</span>
                    <span className="tabular-nums text-caption text-slate-muted">420 KB</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-tint-mid bg-white px-3 py-2 text-small">
                    <span>Week 02 Slides (PPTX)</span>
                    <span className="tabular-nums text-caption text-slate-muted">890 KB</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button size="sm" variant="outline" className="w-full">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Both
                  </Button>
                </CardFooter>
              </Card>

              <Card surface="navy">
                <CardHeader>
                  <div className="flex items-center gap-2 text-brand-orange-light">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span className="text-caption font-semibold uppercase">
                      Verified Certificate
                    </span>
                  </div>
                  <CardTitle className="pt-1 text-white">Level Completion</CardTitle>
                  <CardDescription className="text-tint-mid">
                    Complete all 6 weeks, graded assignments, and your capstone to earn a publicly
                    verifiable PDF certificate.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-caption text-tint-strong">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> 6 Weeks
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> Self-paced + Deadlines
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-h3 text-slate-heading">Data Table</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead className="text-right">Fee (NGN)</TableHead>
                  <TableHead className="text-right">Enrolled</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SAMPLE_COURSES.map((row) => (
                  <TableRow key={row.course}>
                    <TableCell className="font-semibold text-navy">{row.course}</TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell>{row.level}</TableCell>
                    <TableCell numeric className="font-medium text-navy">
                      {formatNgnFromKobo(row.feeKobo)}
                    </TableCell>
                    <TableCell numeric>{row.students}</TableCell>
                    <TableCell>
                      <Badge variant={row.status === "Free" ? "success" : "blue"}>
                        {row.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-3">
            <h3 className="text-h3 text-slate-heading">Alerts &amp; Modal</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <Alert variant="info" title="Low-bandwidth mode active">
                Video lessons default to 360p and weekly PDFs are compressed under 1 MB.
              </Alert>
              <Alert variant="success" title="Payment verified">
                Your enrollment in HTML/CSS Beginner is active. Chidi Okonkwo is your assigned
                instructor.
              </Alert>
              <Alert variant="warning" title="Assignment due in 24 hours">
                Submit Week 4 Data Cleaning Exercise before Sunday, 11:59 PM WAT.
              </Alert>
              <Alert variant="error" title="Payment could not be verified">
                Paystack returned an unconfirmed transaction reference. No charge was recorded.
              </Alert>
            </div>
            <div className="pt-2">
              <ModalDemo />
            </div>
          </div>
        </section>

        <section id="states" className="space-y-4">
          <div className="border-b border-tint-mid pb-3">
            <h2 className="text-h2 text-navy">4. Empty, Loading &amp; Error States</h2>
            <p className="text-small text-slate-muted">
              Every list and data view handles empty results, slow networks, and failures cleanly.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <StateBlock
              variant="empty"
              title="No enrolled courses yet"
              description="Start with a free 1–2 week soft-skill course or explore our 12-week technical tracks."
              action={<Button variant="primary">Browse Course Catalog</Button>}
            />
            <StateBlock
              variant="error"
              title="Could not load your submissions"
              description="Your internet connection dropped while fetching Week 3 grades. Your saved work is safe."
              action={<Button variant="outline">Try Again</Button>}
            />
          </div>

          <div className="space-y-2 rounded-lg border border-tint-mid bg-white p-5">
            <p className="text-caption font-semibold uppercase text-slate-muted">
              Loading Skeleton Example
            </p>
            <div className="space-y-3">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full max-w-md" />
              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-navy-light bg-navy py-8 text-small text-tint-mid">
        <div className="container flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <span className="font-semibold text-white">Buckle Up Academy</span>
          <span>Design System — Orange for actions, Navy for structure.</span>
        </div>
      </footer>
    </div>
  );
}
