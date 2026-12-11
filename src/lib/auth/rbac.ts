import type { Role } from "@prisma/client";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
  twoFactorEnabled: boolean;
  twoFactorVerified?: boolean;
}

export class AuthorizationError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 403) {
    super(message);
    this.name = "AuthorizationError";
    this.statusCode = statusCode;
  }
}

export const PUBLIC_ROUTE_PREFIXES = [
  "/",
  "/catalog",
  "/design-system",
  "/verify",
  "/login",
  "/register",
  "/verify-email",
  "/reset-password",
  "/api/auth",
  "/api/health",
  "/api/webhooks/paystack",
  "/api/catalog",
  "/api/certificates/verify",
];

const ROLE_ROUTE_RULES: Array<{ prefix: string; allowedRoles: Role[] }> = [
  { prefix: "/admin", allowedRoles: ["ADMIN"] },
  { prefix: "/api/admin", allowedRoles: ["ADMIN"] },
  { prefix: "/instructor", allowedRoles: ["INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/instructor", allowedRoles: ["INSTRUCTOR", "ADMIN"] },
  { prefix: "/dashboard", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/learn", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/assignments", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/payments", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/certificates", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/two-factor", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/student", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/payments", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/uploads", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/files", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/certificates", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { prefix: "/api/notifications", allowedRoles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
];

export function isPublicPath(pathname: string): boolean {
  if (pathname === "/") {
    return true;
  }
  return PUBLIC_ROUTE_PREFIXES.some(
    (prefix) => prefix !== "/" && (pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

/**
 * Deny-by-default route authorization check.
 */
export function canAccessRoute(pathname: string, role: Role | null | undefined): boolean {
  if (isPublicPath(pathname)) {
    return true;
  }
  if (!role) {
    return false;
  }
  const matched = ROLE_ROUTE_RULES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)
  );
  if (!matched) {
    // Deny by default for unknown protected routes
    return false;
  }
  return matched.allowedRoles.includes(role);
}

export function getDashboardPathForRole(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "INSTRUCTOR":
      return "/instructor/dashboard";
    case "STUDENT":
    default:
      return "/dashboard";
  }
}

export function assertAuthenticated(
  user: AuthenticatedUser | null | undefined
): AuthenticatedUser {
  if (!user) {
    throw new AuthorizationError("Authentication required.", 401);
  }
  return user;
}

export function assertRole(
  user: AuthenticatedUser | null | undefined,
  allowedRoles: Role[]
): AuthenticatedUser {
  const authed = assertAuthenticated(user);
  if (!allowedRoles.includes(authed.role)) {
    throw new AuthorizationError("You do not have permission to perform this action.", 403);
  }
  return authed;
}

/**
 * Prevent IDOR: ensure caller either owns the resource or is an Admin.
 */
export function assertOwnershipOrAdmin(
  user: AuthenticatedUser | null | undefined,
  ownerUserId: string
): AuthenticatedUser {
  const authed = assertAuthenticated(user);
  if (authed.role !== "ADMIN" && authed.id !== ownerUserId) {
    throw new AuthorizationError("Access denied to another user's resource.", 403);
  }
  return authed;
}
