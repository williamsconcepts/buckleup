"use client";

import * as React from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";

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
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to create account.");
      } else {
        setSuccess(data.message ?? "Account created. Check your email to verify.");
      }
    } catch {
      setError("Network error during registration. Please try again.");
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
          <CardTitle>Create your student account</CardTitle>
          <CardDescription>
            Enroll in free soft-skill courses right away or purchase a 12-week technical track.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chinedu@example.com"
              />
            </FormField>

            <FormField
              id="reg-password"
              label="Password"
              helperText="At least 10 characters with uppercase, lowercase, number, and symbol."
              required
            >
              <Input
                id="reg-password"
                type="password"
                minLength={10}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormField>

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              Create Free Account
            </Button>

            <p className="text-center text-small text-slate-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand-blue hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
