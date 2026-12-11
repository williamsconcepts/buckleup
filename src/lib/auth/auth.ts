import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getNextLockoutState, isAccountLocked, verifyPassword } from "@/lib/auth/password";
import { requiresTwoFactor, verifyTotpCode } from "@/lib/auth/totp";
import { recordAuditLog } from "@/lib/security/audit";

const CredentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  totpCode: z.string().optional(),
});

const providers: NextAuthConfig["providers"] = [
  Credentials({
    name: "Email and Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      totpCode: { label: "2FA Code", type: "text" },
    },
    async authorize(rawCredentials) {
      const parsed = CredentialsSchema.safeParse(rawCredentials);
      if (!parsed.success) {
        return null;
      }

      const email = parsed.data.email.toLowerCase().trim();
      const user = await prisma.user.findFirst({
        where: { email, deletedAt: null },
        include: { profile: true },
      });

      if (!user || !user.isActive || !user.passwordHash) {
        return null;
      }

      if (isAccountLocked(user.lockedUntil)) {
        await recordAuditLog({
          actorId: user.id,
          action: "AUTH_LOCKED_LOGIN_ATTEMPT",
          entityType: "User",
          entityId: user.id,
        });
        return null;
      }

      const validPassword = await verifyPassword(user.passwordHash, parsed.data.password);
      if (!validPassword) {
        const nextLock = getNextLockoutState(user.failedLoginAttempts);
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: nextLock.failedLoginAttempts,
            lockedUntil: nextLock.lockedUntil,
          },
        });
        if (nextLock.lockedUntil) {
          await recordAuditLog({
            actorId: user.id,
            action: "AUTH_ACCOUNT_LOCKED",
            entityType: "User",
            entityId: user.id,
          });
        }
        return null;
      }

      // If 2FA is enabled, require valid TOTP code on sign-in
      if (user.twoFactorEnabled && user.twoFactorSecret) {
        if (!parsed.data.totpCode || !verifyTotpCode(user.twoFactorSecret, parsed.data.totpCode)) {
          return null;
        }
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });

      return {
        id: user.id,
        email: user.email,
        name: user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
        twoFactorRequired: requiresTwoFactor(user.role) && !user.twoFactorEnabled,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: false,
    })
  );
}

export const authConfig: NextAuthConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { adapter: PrismaAdapter(prisma) }
    : {}),
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8-hour short-lived session
    updateAge: 60 * 30, // rotate every 30 minutes
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const typedUser = user as {
          id?: string;
          role?: Role;
          twoFactorEnabled?: boolean;
          twoFactorRequired?: boolean;
        };
        token.sub = typedUser.id ?? token.sub;
        token.role = typedUser.role ?? "STUDENT";
        token.twoFactorEnabled = typedUser.twoFactorEnabled ?? false;
        token.twoFactorRequired = typedUser.twoFactorRequired ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        (session.user as { role?: Role }).role = (token.role as Role) ?? "STUDENT";
        (session.user as { twoFactorEnabled?: boolean }).twoFactorEnabled = Boolean(
          token.twoFactorEnabled
        );
        (session.user as { twoFactorRequired?: boolean }).twoFactorRequired = Boolean(
          token.twoFactorRequired
        );
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
