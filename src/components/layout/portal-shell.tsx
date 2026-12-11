import * as React from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Shield,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MobileNavMenu } from "@/components/layout/mobile-nav";
import { SignOutButton } from "@/components/auth/sign-out-button";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-light bg-navy text-white">
      <div className="container relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-orange text-navy">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-body font-bold tracking-tight text-white">Buckle Up Academy</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          <Link href="/catalog?type=SOFT" className="text-small text-tint-mid hover:text-white">
            Free Soft Skills
          </Link>
          <Link href="/catalog?type=HARD" className="text-small text-tint-mid hover:text-white">
            12-Week Hard Skills
          </Link>
          <Link href="/catalog" className="text-small text-tint-mid hover:text-white">
            Full Catalog
          </Link>
          <Link
            href="/verify/BUA-2026-SAMPLE"
            className="text-small text-tint-mid hover:text-white"
          >
            Verify Certificate
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            size="sm"
            variant="ghost"
            className="hidden text-tint-mid hover:bg-navy-light hover:text-white sm:inline-flex"
          >
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild size="sm" variant="primary">
            <Link href="/register">Get Started</Link>
          </Button>
          <MobileNavMenu />
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-navy-light bg-navy py-10 text-small text-tint-mid">
      <div className="container grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <p className="font-bold text-white">Buckle Up Academy</p>
          <p className="text-caption text-tint-strong">
            Structured 12-week technical courses and free self-paced soft-skill courses designed for
            practical career growth.
          </p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-white">Catalog</p>
          <ul className="space-y-1 text-caption">
            <li>
              <Link href="/catalog?type=SOFT" className="hover:text-white">
                Soft Skills (Free)
              </Link>
            </li>
            <li>
              <Link href="/catalog?category=web-development" className="hover:text-white">
                Web Development
              </Link>
            </li>
            <li>
              <Link href="/catalog?category=data-and-databases" className="hover:text-white">
                Data &amp; Databases
              </Link>
            </li>
            <li>
              <Link href="/catalog?category=cloud" className="hover:text-white">
                Cloud &amp; AI
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-white">Account</p>
          <ul className="space-y-1 text-caption">
            <li>
              <Link href="/register" className="hover:text-white">
                Create Free Account
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/verify/BUA-2026-SAMPLE" className="hover:text-white">
                Verify a Certificate
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-white">Standards</p>
          <ul className="space-y-1 text-caption">
            <li>Payments secured by Paystack (NGN)</li>
            <li>NDPR-aligned data protection</li>
            <li>Mobile-first, low-bandwidth delivery</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PORTAL_NAV: Record<"STUDENT" | "INSTRUCTOR" | "ADMIN", NavItem[]> = {
  STUDENT: [
    { href: "/dashboard", label: "My Learning", icon: LayoutDashboard },
    { href: "/catalog", label: "Browse Catalog", icon: BookOpen },
    { href: "/learn/javascript", label: "Course Player", icon: ClipboardCheck },
    { href: "/verify/BUA-2026-SAMPLE", label: "Certificates", icon: Award },
  ],
  INSTRUCTOR: [
    { href: "/instructor/dashboard", label: "Overview & Grading", icon: LayoutDashboard },
    { href: "/instructor/pricing", label: "Level Pricing", icon: Tag },
    { href: "/catalog", label: "Course Catalog", icon: BookOpen },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Analytics & Overview", icon: LayoutDashboard },
    { href: "/admin/courses", label: "Course Builder & Import", icon: BookOpen },
    { href: "/admin/pricing", label: "Price Rules & Queue", icon: CreditCard },
    { href: "/api/admin/audit-logs/export", label: "Export Audit CSV", icon: Shield },
    { href: "/design-system", label: "Design System", icon: Settings },
  ],
};

export function PortalShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const navItems = PORTAL_NAV[role];

  return (
    <div className="flex min-h-screen flex-col bg-tint-soft">
      <header className="border-b border-navy-light bg-navy text-white">
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-orange text-navy">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-bold text-white">Buckle Up Academy</span>
            </Link>
            <Badge variant="orange">{role}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-navy-muted bg-navy-light text-white hover:bg-navy-muted hover:text-white"
            >
              <Link href="/catalog">Catalog</Link>
            </Button>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="container flex flex-1 flex-col gap-6 py-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-60">
          <nav
            aria-label={`${role} portal navigation`}
            className="space-y-1 rounded-lg border border-tint-mid bg-white p-2"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-small font-medium text-slate-heading transition-colors hover:bg-tint-soft hover:text-navy"
                >
                  <Icon className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
          <div className="border-b border-tint-mid pb-4">
            <h1 className="text-h1 text-navy">{title}</h1>
            <p className="text-small text-slate-muted">{subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
