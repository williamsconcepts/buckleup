"use client";

import * as React from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export default function RegisterPage() {
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password }),
      });
      const isJson = response.headers.get("content-type")?.includes("application/json");
      const data = isJson ? ((await response.json()) as { error?: string; message?: string }) : {};
      if (!response.ok) {
        setError(data.error ?? `Registration failed (HTTP ${response.status}).`);
        return;
      }

      setSuccess("Account created! Signing you into your dashboard...");
      const loginResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (loginResult && !loginResult.error) {
        window.location.href = "/dashboard?welcome=1";
      } else {
        window.location.href = "/login?registered=1";
      }
    } catch {
      setError("Could not reach the server. Confirm the app is running and try again.");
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
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Sign In</Link>
          </Button>
        </div>
      </div>

      <div className="container grid max-w-5xl gap-8 py-10 lg:grid-cols-12 lg:items-center">
        {/* Left Navy Context Panel */}
        <div className="hidden rounded-lg bg-navy p-8 text-white lg:col-span-5 lg:block">
          <p className="text-caption font-semibold uppercase tracking-wider text-brand-orange-light">
            Start Learning Today
          </p>
          <h1 className="mt-2 text-h2 text-white">One account for free and paid tracks.</h1>
          <p className="mt-3 text-small text-tint-mid">
            Create your free student account to enroll instantly in soft-skill courses or unlock
            12-week technical tracks with dedicated instructors.
          </p>
          <ul className="mt-6 space-y-3 text-small text-tint-mid">
            <li className="flex gap-2.5">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
              <span>8 free self-paced soft-skill courses available right away</span>
            </li>
            <li className="flex gap-2.5">
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
              <span>Weekly PDF study guides &amp; PowerPoint decks for offline review</span>
            </li>
            <li className="flex gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
                aria-hidden="true"
              />
              <span>Pay per level in NGN via Paystack—Beginner first, Intermediate later</span>
            </li>
            <li className="flex gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
                aria-hidden="true"
              />
              <span>Publicly verifiable PDF certificates on level completion</span>
            </li>
          </ul>
        </div>

        {/* Right Form Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-h2">Create your student account</CardTitle>
            <CardDescription>
              Use a strong password or click &quot;Suggest strong password&quot; to generate one
              automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <GoogleSignInButton callbackUrl="/dashboard?welcome=1" />
            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? <Alert variant="error">{error}</Alert> : null}
              {success ? <Alert variant="success">{success}</Alert> : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField id="reg-first" label="First name" required>
                  <Input
                    id="reg-first"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Chinedu"
                  />
                </FormField>
                <FormField id="reg-last" label="Last name" required>
                  <Input
                    id="reg-last"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Okafor"
                  />
                </FormField>
              </div>

              <FormField id="reg-email" label="Email address" required>
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chinedu@example.com"
                />
              </FormField>

              <FormField id="reg-password" label="Password" required>
                <PasswordInput
                  id="reg-password"
                  autoComplete="new-password"
                  minLength={10}
                  required
                  value={password}
                  onChange={setPassword}
                  placeholder="Enter or generate a strong password"
                  allowSuggest
                  showStrength
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={loading}
              >
                Create Free Account
              </Button>

              <p className="text-center text-small text-slate-muted">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-brand-blue hover:underline">
                  Sign in here
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
