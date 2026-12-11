"use client";

import * as React from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const [loading, setLoading] = React.useState(false);

  async function handleSignOut() {
    setLoading(true);
    await signOut({ callbackUrl: "/" });
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      isLoading={loading}
      onClick={handleSignOut}
      className="text-tint-mid hover:bg-navy-light hover:text-white"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      Sign Out
    </Button>
  );
}
