"use client";

import * as React from "react";
import { Check, Copy, Eye, EyeOff, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*?";

/**
 * Generate a cryptographically random, memorable-length 14-character strong password
 * guaranteed to satisfy Buckle Up Academy's OWASP ASVS L2 password policy.
 */
export function generateStrongPassword(length = 14): string {
  const all = UPPER + LOWER + DIGITS + SYMBOLS;
  const pick = (charset: string) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return charset[(buf[0] ?? 0) % charset.length] ?? charset[0]!;
  };

  const required = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SYMBOLS)];
  const restCount = Math.max(6, length - required.length);
  const chars = [...required];
  for (let i = 0; i < restCount; i++) {
    chars.push(pick(all));
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const j = (buf[0] ?? 0) % (i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }

  return chars.join("");
}

export interface PasswordInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "value"
> {
  id: string;
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  allowSuggest?: boolean;
  showStrength?: boolean;
}

export function PasswordInput({
  id,
  value,
  onChange,
  hasError,
  allowSuggest = false,
  showStrength = false,
  className,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const checks = [
    { label: "10+ characters", met: value.length >= 10 },
    { label: "Uppercase", met: /[A-Z]/.test(value) },
    { label: "Lowercase", met: /[a-z]/.test(value) },
    { label: "Number", met: /[0-9]/.test(value) },
    { label: "Symbol", met: /[^A-Za-z0-9]/.test(value) },
  ];
  const metCount = checks.filter((c) => c.met).length;

  function handleSuggest() {
    const suggested = generateStrongPassword(14);
    onChange(suggested);
    setVisible(true);
    setCopied(false);
  }

  async function handleCopy() {
    if (!value || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in insecure context — ignore silently
    }
  }

  return (
    <div className="space-y-2">
      <div className="relative flex items-center">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={hasError || undefined}
          className={cn(
            "flex h-10 w-full rounded-md border bg-white py-2 pl-3 pr-20 text-small text-navy transition-colors placeholder:text-slate-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-tint-soft disabled:opacity-60",
            hasError
              ? "border-danger focus-visible:ring-danger"
              : "border-tint-strong hover:border-brand-blue-soft",
            className
          )}
          {...props}
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {allowSuggest && value ? (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "Password copied" : "Copy password"}
              title={copied ? "Copied" : "Copy password"}
              className="rounded p-1.5 text-slate-heading transition-colors hover:bg-tint-soft hover:text-navy"
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Hide password" : "Show password"}
            title={visible ? "Hide password" : "Show password"}
            className="rounded p-1.5 text-slate-heading transition-colors hover:bg-tint-soft hover:text-navy"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {allowSuggest ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSuggest}
            className="inline-flex items-center gap-1.5 text-caption font-semibold text-brand-blue transition-colors hover:text-navy hover:underline"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Suggest strong password
          </button>
          {copied ? (
            <span className="text-caption font-medium text-success-text">Copied to clipboard</span>
          ) : null}
        </div>
      ) : null}

      {showStrength && value.length > 0 ? (
        <div className="space-y-1.5 rounded-md border border-tint-mid bg-tint-soft p-2.5">
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  step <= metCount
                    ? metCount === 5
                      ? "bg-success"
                      : "bg-brand-orange"
                    : "bg-tint-mid"
                )}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-caption">
            {checks.map((c) => (
              <span
                key={c.label}
                className={cn(
                  "inline-flex items-center gap-1",
                  c.met ? "font-medium text-success-text" : "text-slate-muted"
                )}
              >
                <Check
                  className={cn("h-3 w-3", c.met ? "opacity-100" : "opacity-30")}
                  aria-hidden="true"
                />
                {c.label}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
