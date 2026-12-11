export interface ClientSignInResult {
  ok: boolean;
  error?: string;
  role?: string;
}

/**
 * Direct, transparent Auth.js v5 Credentials sign-in helper.
 * Avoids next-auth/react's silent `undefined` return on provider/CSRF errors
 * and surfaces exact server error status when misconfigured.
 */
export async function signInWithCredentials(
  email: string,
  password: string
): Promise<ClientSignInResult> {
  const csrfRes = await fetch("/api/auth/csrf", {
    method: "GET",
    credentials: "same-origin",
  });

  if (!csrfRes.ok) {
    return {
      ok: false,
      error: `Auth service error (HTTP ${csrfRes.status} on /api/auth/csrf). Check AUTH_SECRET in Vercel Environment Variables and redeploy.`,
    };
  }

  const csrfData = (await csrfRes.json()) as { csrfToken?: string };
  if (!csrfData.csrfToken) {
    return {
      ok: false,
      error: "Auth service did not return a CSRF token. Check AUTH_SECRET on the server.",
    };
  }

  const body = new URLSearchParams({
    email: email.trim().toLowerCase(),
    password,
    csrfToken: csrfData.csrfToken,
    callbackUrl: `${window.location.origin}/dashboard`,
  });

  const loginRes = await fetch("/api/auth/callback/credentials", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Auth-Return-Redirect": "1",
    },
    body,
  });

  if (!loginRes.ok) {
    return {
      ok: false,
      error: `Sign-in request failed (HTTP ${loginRes.status}). Check server logs.`,
    };
  }

  let redirectUrl = "";
  try {
    const json = (await loginRes.json()) as { url?: string };
    redirectUrl = json.url ?? "";
  } catch {
    // Non-JSON response
  }

  if (redirectUrl) {
    try {
      const parsed = new URL(redirectUrl, window.location.origin);
      const authError = parsed.searchParams.get("error");
      if (authError) {
        return {
          ok: false,
          error:
            authError === "CredentialsSignin"
              ? "Invalid email or password. Account locks after 5 failed attempts."
              : `Authentication error (${authError}).`,
        };
      }
    } catch {
      // Ignore URL parse error
    }
  }

  // Verify the session cookie was established and read the user's role
  const sessionRes = await fetch("/api/auth/session", {
    method: "GET",
    credentials: "same-origin",
  });
  const sessionData = sessionRes.ok
    ? ((await sessionRes.json()) as { user?: { role?: string } })
    : null;

  if (!sessionData?.user) {
    return {
      ok: false,
      error: "Invalid email or password. Account locks after 5 failed attempts.",
    };
  }

  return { ok: true, role: sessionData.user.role ?? "STUDENT" };
}
