"use client";

import * as React from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ArrowLeft, GraduationCap, Lock, ShieldCheck } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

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
      const result = await signIn("credentials", {
        email,
        password,
        totpCode,
        redirect: false,
      });
      if (!result || result.error) {
        setError("Invalid credentials or 2FA code. Account locks after 5 failed attempts.");
      } else {
        // Route each user strictly to their own role's portal
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = sessionRes.ok
          ? ((await sessionRes.json()) as { user?: { role?: string } })
          : null;
        const role = sessionData?.user?.role;
        if (role === "ADMIN") {
          window.location.href = "/admin/dashboard";
        } else if (role === "INSTRUCTOR") {
          window.location.href = "/instructor/dashboard";
        } else {
          window.location.href = "/dashboard";
        }
      }
    } catch {
      setError("Could not reach the server. Confirm the app and database are running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-tint-soft">
      {/* Top Bar with Back to Home */}
      <div className="border-b border-tint-mid bg-white">
        <div className="container flex h-14 items-center justify-between">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </Button>
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-orange text-navy">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-small font-bold text-navy">Buckle Up Academy</span>
          </Link>
          <Button asChild variant="primary" size="sm">
            <Link href="/register">Create Account</Link>
          </Button>
        </div>
      </div>

      <div className="container grid max-w-5xl gap-8 py-10 lg:grid-cols-12 lg:items-center">
        {/* Left Navy Security Context Panel */}
        <div className="hidden rounded-lg bg-navy p-8 text-white lg:col-span-5 lg:block">
          <p className="text-caption font-semibold uppercase tracking-wider text-brand-orange-light">
            Welcome Back
          </p>
          <h1 className="mt-2 text-h2 text-white">Pick up right where you left off.</h1>
          <p className="mt-3 text-small text-tint-mid">
            Sign in to resume your current week, download offline PDF guides and PowerPoint decks,
            or review instructor feedback.
          </p>
          <div className="mt-6 space-y-3 rounded-md border border-navy-muted bg-navy-light p-4 text-caption text-tint-mid">
            <div className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              Protected with Argon2id &amp; 2FA
            </div>
            <p>
              Instructor and Admin accounts require a 6-digit TOTP authenticator code. Students can
              optionally enable 2FA from their dashboard.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-h2">Sign in to your account</CardTitle>
            <CardDescription>
              Enter your email and password to access your Student, Instructor, or Admin portal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <GoogleSignInButton callbackUrl="/dashboard" />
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
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={setPassword}
                  placeholder="Enter your password"
                  allowSuggest
                />
              </FormField>

              <FormField
                id="login-totp"
                label="Two-factor code (if enabled)"
                helperText="Mandatory for Instructor and Admin accounts."
              >
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-muted"
                    aria-hidden="true"
                  />
                  <Input
                    id="login-totp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="pl-9 tabular-nums"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={loading}
              >
                Sign In
              </Button>

              <p className="text-center text-small text-slate-muted">
                New to Buckle Up Academy?{" "}
                <Link href="/register" className="font-semibold text-brand-blue hover:underline">
                  Create a free student account
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
