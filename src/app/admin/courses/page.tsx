"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { PortalShell } from "@/components/layout/portal-shell";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Textarea } from "@/components/ui/input";
import { SEED_COURSES } from "@/lib/db/seed-data";

export default function AdminCoursesPage() {
  const [jsonInput, setJsonInput] = React.useState("");
  const [status, setStatus] = React.useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [importing, setImporting] = React.useState(false);

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setImporting(true);
    try {
      const parsed: unknown = JSON.parse(jsonInput);
      const response = await fetch("/api/admin/courses/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await response.json()) as {
        error?: string;
        slug?: string;
        weeksImported?: number;
        lessonsImported?: number;
      };
      if (!response.ok) {
        setStatus({ type: "error", text: data.error ?? "Bulk import failed." });
      } else {
        setStatus({
          type: "success",
          text: `Imported ${data.slug}: ${data.weeksImported} weeks and ${data.lessonsImported} lessons.`,
        });
      }
    } catch {
      setStatus({ type: "error", text: "Invalid JSON syntax. Paste a valid course.json payload." });
    } finally {
      setImporting(false);
    }
  }

  return (
    <PortalShell
      role="ADMIN"
      title="Course Builder & Bulk Importer"
      subtitle="Data-driven catalog management — add categories, 12-week hard-skill courses, or 1–2 week soft-skill courses with zero code changes."
    >
      <Card>
        <CardHeader>
          <CardTitle>Bulk Import Curriculum (JSON)</CardTitle>
          <CardDescription>
            Paste any <code>/content/hard-skills/&lt;course&gt;/course.json</code> or{" "}
            <code>/content/soft-skills/&lt;course&gt;/course.json</code> payload to upsert all
            levels, weeks, lessons, quizzes, and assignments in one step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBulkImport} className="space-y-4">
            {status ? (
              <Alert variant={status.type === "error" ? "error" : "success"}>{status.text}</Alert>
            ) : null}

            <FormField id="bulk-json" label="Course JSON payload" required>
              <Textarea
                id="bulk-json"
                rows={8}
                className="font-mono text-caption"
                placeholder='{"slug": "javascript", "categorySlug": "web-development", ...}'
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
              />
            </FormField>

            <Button type="submit" variant="primary" isLoading={importing}>
              <Upload className="h-4 w-4" aria-hidden="true" /> Validate &amp; Import Curriculum
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Registered Catalog ({SEED_COURSES.length} Courses)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SEED_COURSES.map((course) => (
            <div
              key={course.slug}
              className="flex items-center justify-between rounded-md border border-tint-mid bg-white p-3"
            >
              <div>
                <p className="text-small font-semibold text-navy">{course.title}</p>
                <p className="text-caption text-slate-muted">{course.durationWeeks} weeks</p>
              </div>
              <Badge variant={course.type === "SOFT" ? "success" : "navy"}>{course.type}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </PortalShell>
  );
}
