"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

/**
 * Automatically checks Auth.js `/api/auth/providers` and renders "Continue with Google"
 * whenever GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET are configured in Vercel / .env.
 */
export function GoogleSignInButton({ callbackUrl = "/dashboard" }: { callbackUrl?: string }) {
  const [googleEnabled, setGoogleEnabled] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/auth/providers")
      .then((res) => (res.ok ? res.json() : null))
      .then((providers: Record<string, unknown> | null) => {
        if (mounted && providers && "google" in providers) {
          setGoogleEnabled(true);
        }
      })
      .catch(() => {
        // Ignore silently — email/password remains available
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!googleEnabled) {
    return null;
  }

  async function handleGoogle() {
    setLoading(true);
    await signIn("google", { callbackUrl });
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        isLoading={loading}
        onClick={handleGoogle}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.11A12 12 0 0 0 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.11z"
          />
          <path
            fill="#EA4335"
            d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        Continue with Google
      </Button>
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-tint-mid" />
        <span className="mx-3 text-caption text-slate-muted">or with email</span>
        <div className="flex-grow border-t border-tint-mid" />
      </div>
    </div>
  );
}
