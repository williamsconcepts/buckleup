import * as React from "react";
import { requirePortalRole } from "@/lib/auth/portal-guard";

export const dynamic = "force-dynamic";

export default async function InstructorLayout({ children }: { children: React.ReactNode }) {
  await requirePortalRole(["INSTRUCTOR"]);
  return <>{children}</>;
}
