"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[APP_ERROR_BOUNDARY]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-tint-soft px-4 text-center">
      <div className="w-full max-w-md space-y-4 rounded-lg border border-danger/35 bg-white p-6">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-danger-soft text-danger-text">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-h2 text-navy">Something went wrong</h1>
        <p className="text-small text-slate-muted">
          We hit an unexpected error loading this page. Try refreshing or returning to the home
          page.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button variant="primary" onClick={reset}>
            Try Again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
