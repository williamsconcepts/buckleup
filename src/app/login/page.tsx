"use client";

import * as React from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";

export default function LoginPage() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [totpCode, setTotpCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/callback/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totpCode }),
      });
      if (!response.ok) {
        setError("Invalid credentials or 2FA code. Account locks after 5 failed attempts.");
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setError("Network error while signing in. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-tint-soft px-4 py-12">
      <Link href="/" className="mb-6 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-orange text-navy">
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="text-h4 font-bold text-navy">Buckle Up Academy</span>
      </Link>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to your account</CardTitle>
          <CardDescription>
            Access your enrolled courses, weekly downloads, and instructor feedback.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? <Alert variant="error">{error}</Alert> : null}

            <FormField id="login-email" label="Email address" required>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ada@example.com"
              />
            </FormField>

            <FormField id="login-password" label="Password" required>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormField>

            <FormField
              id="login-totp"
              label="Two-factor code (if enabled)"
              helperText="Mandatory for Instructor and Admin accounts."
            >
              <Input
                id="login-totp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
              />
            </FormField>

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              Sign In
            </Button>

            <p className="text-center text-small text-slate-muted">
              New to Buckle Up Academy?{" "}
              <Link href="/register" className="font-semibold text-brand-blue hover:underline">
                Create an account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
