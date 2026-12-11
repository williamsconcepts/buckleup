import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth/auth";
import {
  assertAuthenticated,
  assertRole,
  type AuthenticatedUser,
} from "@/lib/auth/rbac";

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }
  const typed = session.user as {
    id: string;
    email: string;
    role?: Role;
    twoFactorEnabled?: boolean;
  };
  return {
    id: typed.id,
    email: typed.email,
    role: typed.role ?? "STUDENT",
    twoFactorEnabled: Boolean(typed.twoFactorEnabled),
  };
}

export async function requireServerUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  return assertAuthenticated(user);
}

export async function requireServerRole(allowedRoles: Role[]): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  return assertRole(user, allowedRoles);
}
