import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { StateBlock } from "@/components/ui/state-block";
import { SEED_CATEGORIES, SEED_COURSES } from "@/lib/db/seed-data";
import { formatNgnFromKobo } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Course Catalog",
  description:
    "Browse free 1–2 week soft-skill courses and paid 12-week hard-skill tracks in Web Development, Data, Cloud, and AI.",
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeType = params.type === "SOFT" || params.type === "HARD" ? params.type : "ALL";
  const activeCategory = params.category ?? "";
  const query = (params.q ?? "").trim().toLowerCase();

  const filtered = SEED_COURSES.filter((course) => {
    if (activeType !== "ALL" && course.type !== activeType) return false;
    if (activeCategory && course.categorySlug !== activeCategory) return false;
    if (
      query &&
      !course.title.toLowerCase().includes(query) &&
      !course.subtitle.toLowerCase().includes(query) &&
      !course.overview.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  const categoryMap = new Map(SEED_CATEGORIES.map((c) => [c.slug, c.name]));

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />

      <section className="border-b border-tint-mid bg-tint-soft py-10">
        <div className="container space-y-5">
          <div className="space-y-1">
            <h1 className="text-h1 text-navy">Course Catalog</h1>
            <p className="text-body text-slate-heading">
              10 instructor-guided 12-week hard-skill tracks and 8 free self-paced soft-skill
              courses.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant={activeType === "ALL" ? "secondary" : "outline"}>
              <Link href="/catalog">All Courses ({SEED_COURSES.length})</Link>
            </Button>
            <Button asChild size="sm" variant={activeType === "HARD" ? "secondary" : "outline"}>
              <Link href="/catalog?type=HARD">Hard Skills — Paid (10)</Link>
            </Button>
            <Button asChild size="sm" variant={activeType === "SOFT" ? "secondary" : "outline"}>
              <Link href="/catalog?type=SOFT">Soft Skills — Free (8)</Link>
            </Button>
          </div>

          <form
            action="/catalog"
            method="GET"
            className="grid gap-3 rounded-lg border border-tint-mid bg-white p-4 sm:grid-cols-12"
          >
            {activeType !== "ALL" ? <input type="hidden" name="type" value={activeType} /> : null}
            <div className="relative sm:col-span-6">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-muted"
                aria-hidden="true"
              />
              <Input
                name="q"
                defaultValue={params.q ?? ""}
                placeholder="Search by course or skill (e.g. SQL, React, Budgeting)"
                className="pl-9"
              />
            </div>
            <div className="sm:col-span-4">
              <Select name="category" defaultValue={activeCategory} aria-label="Filter by category">
                <option value="">All Categories</option>
                {SEED_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" className="w-full">
                Filter
              </Button>
            </div>
          </form>
        </div>
      </section>

      <main className="container flex-1 py-10">
        {filtered.length === 0 ? (
          <StateBlock
            variant="empty"
            title="No courses match your filters"
            description="Try clearing your search term or switching between Soft Skills and Hard Skills."
            action={
              <Button asChild variant="outline">
                <Link href="/catalog">Reset Filters</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const beginner = course.levels.find((l) => l.level === "BEGINNER");
              const intermediate = course.levels.find((l) => l.level === "INTERMEDIATE");
              const isSoft = course.type === "SOFT";

              return (
                <Card key={course.slug} className="flex flex-col justify-between">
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
                    <CardDescription>{course.overview}</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <div>
                      <p className="text-caption text-slate-muted">
                        {isSoft ? "Self-paced" : "Beginner / Intermediate"}
                      </p>
                      <p className="text-small font-semibold tabular-nums text-navy">
                        {isSoft
                          ? "Free"
                          : `${formatNgnFromKobo(beginner?.priceKobo ?? 0)} / ${formatNgnFromKobo(
                              intermediate?.priceKobo ?? 0
                            )}`}
                      </p>
                    </div>
                    <Button asChild size="sm" variant={isSoft ? "secondary" : "primary"}>
                      <Link href={`/catalog/${course.slug}`}>
                        {isSoft ? "Enroll Free" : "View Course"}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
