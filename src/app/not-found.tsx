import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-tint-soft">
      <PublicHeader />
      <main className="container flex flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="text-caption font-semibold uppercase tracking-wider text-brand-blue">
          404 — Page Not Found
        </p>
        <h1 className="mt-2 text-h1 text-navy">We could not find that page</h1>
        <p className="mt-2 max-w-md text-body text-slate-muted">
          The course or page you requested may have moved. Browse our catalog or return to your
          dashboard.
        </p>
        <div className="mt-6 flex gap-3">
          <Button asChild variant="primary">
            <Link href="/catalog">Browse Catalog</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
