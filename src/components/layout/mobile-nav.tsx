"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const MOBILE_LINKS = [
  { href: "/catalog?type=SOFT", label: "Free Soft Skills" },
  { href: "/catalog?type=HARD", label: "12-Week Hard Skills" },
  { href: "/dashboard", label: "Student Portal" },
  { href: "/instructor/dashboard", label: "Instructor Portal" },
  { href: "/admin/dashboard", label: "Admin Console" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Free Account" },
];

export function MobileNavMenu() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open navigation menu"}
        className="rounded-md p-2 text-tint-mid transition-colors hover:bg-navy-light hover:text-white"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {open ? (
        <div className="absolute left-0 right-0 top-16 z-50 border-b border-navy-light bg-navy px-4 py-3 shadow-modal">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {MOBILE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-small font-medium text-tint-mid transition-colors hover:bg-navy-light hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
