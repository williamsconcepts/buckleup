import sanitizeHtml from "sanitize-html";

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, number[]>();

/**
 * In-memory sliding-window rate limiter (plugs into Redis in multi-instance deployments).
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig,
  nowMs = Date.now()
): RateLimitResult {
  const windowStart = nowMs - config.windowMs;
  const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > windowStart);

  if (timestamps.length >= config.maxRequests) {
    const oldest = timestamps[0] ?? nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + config.windowMs - nowMs) / 1000));
    buckets.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(nowMs);
  buckets.set(key, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimits(): void {
  buckets.clear();
}

export const RATE_LIMIT_PRESETS = {
  auth: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
  passwordReset: { windowMs: 60 * 60 * 1000, maxRequests: 5 },
  payment: { windowMs: 5 * 60 * 1000, maxRequests: 15 },
  upload: { windowMs: 10 * 60 * 1000, maxRequests: 20 },
  api: { windowMs: 60 * 1000, maxRequests: 100 },
} as const;

/**
 * Sanitize user-authored rich text to prevent Stored / Reflected XSS.
 */
export function sanitizeRichText(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "em",
      "u",
      "ul",
      "ol",
      "li",
      "h2",
      "h3",
      "h4",
      "code",
      "pre",
      "blockquote",
      "a",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow" }),
    },
  });
}

/**
 * Validate redirect targets to block Open Redirect attacks.
 * Only relative internal paths starting with a single `/` are permitted.
 */
export function getSafeRedirectPath(
  target: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!target) {
    return fallback;
  }
  const trimmed = target.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  if (/^\/[a-zA-Z0-9\-_./?=&%#]*$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

/**
 * Verify CSRF origin header on state-changing requests.
 */
export function isTrustedOrigin(
  originHeader: string | null,
  hostHeader: string | null,
  allowedOrigins: string[] = []
): boolean {
  if (!originHeader) {
    return false;
  }
  try {
    const parsed = new URL(originHeader);
    if (hostHeader && parsed.host === hostHeader) {
      return true;
    }
    return allowedOrigins.includes(parsed.origin);
  } catch {
    return false;
  }
}

export type AllowedUploadKind = "pdf" | "pptx" | "png" | "jpeg" | "zip";

const MAGIC_BYTES: Record<
  AllowedUploadKind,
  { signature: number[]; mime: string; maxBytes: number }
> = {
  pdf: { signature: [0x25, 0x50, 0x44, 0x46], mime: "application/pdf", maxBytes: 15 * 1024 * 1024 },
  pptx: {
    signature: [0x50, 0x4b, 0x03, 0x04],
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    maxBytes: 25 * 1024 * 1024,
  },
  png: { signature: [0x89, 0x50, 0x4e, 0x47], mime: "image/png", maxBytes: 5 * 1024 * 1024 },
  jpeg: { signature: [0xff, 0xd8, 0xff], mime: "image/jpeg", maxBytes: 5 * 1024 * 1024 },
  zip: { signature: [0x50, 0x4b, 0x03, 0x04], mime: "application/zip", maxBytes: 20 * 1024 * 1024 },
};

export interface FileValidationResult {
  valid: boolean;
  reason?: string;
  mimeType?: string;
}

/**
 * Validate uploaded files strictly by magic bytes and size limit (never trust filename/MIME alone).
 */
export function validateFileMagicBytes(
  bytes: Uint8Array,
  expectedKind: AllowedUploadKind
): FileValidationResult {
  const spec = MAGIC_BYTES[expectedKind];
  if (bytes.byteLength === 0) {
    return { valid: false, reason: "File is empty." };
  }
  if (bytes.byteLength > spec.maxBytes) {
    return {
      valid: false,
      reason: `File exceeds maximum size of ${Math.round(spec.maxBytes / (1024 * 1024))} MB.`,
    };
  }
  const matchesSignature = spec.signature.every((byte, idx) => bytes[idx] === byte);
  if (!matchesSignature) {
    return {
      valid: false,
      reason: `File content does not match expected ${expectedKind.toUpperCase()} signature.`,
    };
  }
  return { valid: true, mimeType: spec.mime };
}

/**
 * Verify Cloudflare Turnstile CAPTCHA token on public forms when configured.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  secretKey = process.env.TURNSTILE_SECRET_KEY
): Promise<boolean> {
  if (!secretKey) {
    // Allow local/test environments without Turnstile keys configured
    return true;
  }
  if (!token) {
    return false;
  }
  const body = new URLSearchParams({ secret: secretKey, response: token });
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  if (!response.ok) {
    return false;
  }
  const data = (await response.json()) as { success?: boolean };
  return data.success === true;
}
