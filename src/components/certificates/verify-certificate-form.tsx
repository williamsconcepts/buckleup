"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";

interface VerifyResponse {
  valid?: boolean;
  certificateCode?: string;
  recipientName?: string;
  courseTitle?: string;
  levelTitle?: string;
  issuedAt?: string;
  revokedAt?: string | null;
  error?: string;
}

export function VerifyCertificateForm({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = React.useState(initialCode);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<VerifyResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const runLookup = React.useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) {
      setError("Please enter a Certificate ID to verify.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/certificates/verify/${encodeURIComponent(cleaned)}`);
      const isJson = response.headers.get("content-type")?.includes("application/json");
      const data: VerifyResponse = isJson ? ((await response.json()) as VerifyResponse) : {};

      if (!response.ok) {
        setError(data.error ?? "No certificate matches that ID.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Could not reach the verification service. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (initialCode.trim()) {
      void runLookup(initialCode);
    }
  }, [initialCode, runLookup]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runLookup(code);
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <div className="flex items-center gap-2 text-brand-blue">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span className="text-caption font-semibold uppercase tracking-wider">
            Public Credential Verification
          </span>
        </div>
        <CardTitle className="pt-1 text-h2">Verify a Buckle Up Academy Certificate</CardTitle>
        <CardDescription>
          Enter the unique Certificate ID printed on the certificate to confirm its authenticity.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <FormField
            id="cert-id-input"
            label="Certificate ID"
            helperText="Example format: BUA-2026-A1B2C3D4"
            required
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-muted"
                aria-hidden="true"
              />
              <Input
                id="cert-id-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter Certificate ID (e.g. BUA-2026-A1B2C3D4)"
                className="pl-9 font-mono uppercase"
                required
              />
            </div>
          </FormField>

          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
            Verify Certificate
          </Button>
        </form>

        {error ? (
          <Alert variant="error" title="Certificate Not Verified">
            {error}
          </Alert>
        ) : null}

        {result ? (
          result.valid ? (
            <div className="border-success/30 space-y-2.5 rounded-md border bg-success-soft p-4 text-small">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-success-text">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Valid Certificate
                </span>
                <Badge variant="success">Verified</Badge>
              </div>
              <div className="space-y-1 pt-1 text-slate-body">
                <p>
                  <strong className="text-navy">Certificate ID:</strong>{" "}
                  <code className="font-mono text-navy">{result.certificateCode}</code>
                </p>
                <p>
                  <strong className="text-navy">Graduate:</strong> {result.recipientName}
                </p>
                <p>
                  <strong className="text-navy">Course:</strong> {result.courseTitle}
                </p>
                <p>
                  <strong className="text-navy">Level:</strong> {result.levelTitle}
                </p>
                {result.issuedAt ? (
                  <p>
                    <strong className="text-navy">Issued:</strong>{" "}
                    {new Date(result.issuedAt).toISOString().slice(0, 10)}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <Alert variant="warning" title="Certificate Revoked">
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                Certificate {result.certificateCode} is no longer active.
              </span>
            </Alert>
          )
        ) : null}
      </CardContent>
    </Card>
  );
}
