import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { getDashboardPathForRole, type AuthenticatedUser } from "@/lib/auth/rbac";

/**
 * Enforce strict server-side portal separation of concerns.
 * - Unauthenticated users are redirected to /login.
 * - Users whose role does not match `allowedRoles` are redirected to their own role's dashboard.
 */
export async function requirePortalRole(allowedRoles: Role[]): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!allowedRoles.includes(user.role)) {
    redirect(getDashboardPathForRole(user.role));
  }
  return user;
}
