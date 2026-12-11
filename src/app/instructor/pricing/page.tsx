"use client";

import * as React from "react";
import { PortalShell } from "@/components/layout/portal-shell";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNgnFromKobo } from "@/lib/utils/format";

export default function InstructorPricingPage() {
  const minKobo = 1500000;
  const maxKobo = 10000000;
  const [nairaInput, setNairaInput] = React.useState("35000");
  const [reason, setReason] = React.useState("");
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const kobo = Math.round(Number(nairaInput) * 100);
    if (!Number.isInteger(kobo) || kobo < minKobo || kobo > maxKobo) {
      setMessage({
        type: "error",
        text: `Price must be between ${formatNgnFromKobo(minKobo)} and ${formatNgnFromKobo(maxKobo)}.`,
      });
      return;
    }
    setMessage({
      type: "success",
      text: `Validated update to ${formatNgnFromKobo(kobo)}. Price changes apply only to new enrollments — existing students are never re-charged.`,
    });
  }

  return (
    <PortalShell
      role="INSTRUCTOR"
      title="Course Level Pricing"
      subtitle="Edit prices for course levels you are assigned to teach within Admin-approved NGN bounds."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="orange">JavaScript — Beginner</Badge>
              <span className="tabular-nums text-caption text-slate-muted">Currency: NGN</span>
            </div>
            <CardTitle className="pt-2">Update Level Fee</CardTitle>
            <CardDescription>
              Allowed range: <strong className="tabular-nums">{formatNgnFromKobo(minKobo)}</strong>{" "}
              to <strong className="tabular-nums">{formatNgnFromKobo(maxKobo)}</strong>. Soft-skill
              courses stay permanently free.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {message ? (
                <Alert variant={message.type === "error" ? "error" : "success"}>
                  {message.text}
                </Alert>
              ) : null}

              <FormField
                id="price-ngn"
                label="New price (NGN)"
                helperText="Stored in integer kobo on the server. Checked against Paystack at checkout."
                required
              >
                <Input
                  id="price-ngn"
                  type="number"
                  min={minKobo / 100}
                  max={maxKobo / 100}
                  step={500}
                  value={nairaInput}
                  onChange={(e) => setNairaInput(e.target.value)}
                />
              </FormField>

              <FormField id="price-reason" label="Reason for change (optional)">
                <Input
                  id="price-reason"
                  placeholder="e.g. Q2 cohort revision with live office hours"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </FormField>

              <Button type="submit" variant="primary" className="w-full">
                Save New Price
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Price History &amp; Audit Trail</CardTitle>
            <CardDescription>
              Every price change is logged in PriceHistory and AuditLog.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Old Price</TableHead>
                  <TableHead className="text-right">New Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>2026-10-01</TableCell>
                  <TableCell numeric>{formatNgnFromKobo(3000000)}</TableCell>
                  <TableCell numeric className="font-semibold text-navy">
                    {formatNgnFromKobo(3500000)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">Applied</Badge>
                  </TableCell>
                  <TableCell>Added weekly PPTX slide decks</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
