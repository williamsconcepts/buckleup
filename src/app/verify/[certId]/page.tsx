import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ certId: string }>;
}) {
  const { certId } = await params;
  const normalizedCode = certId.trim().toUpperCase();
  const isSample = normalizedCode === "BUA-2026-SAMPLE";

  return (
    <div className="flex min-h-screen flex-col bg-tint-soft">
      <PublicHeader />
      <main className="container flex flex-1 items-center justify-center py-12">
        <Card className="w-full max-w-xl">
          <CardHeader>
            <div className="flex items-center gap-2 text-success-text">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <Badge variant={isSample ? "success" : "blue"}>
                {isSample ? "Verified Credential" : "Certificate Lookup"}
              </Badge>
            </div>
            <CardTitle className="pt-2 text-h2">Certificate Verification</CardTitle>
            <CardDescription>
              Certificate ID: <code className="font-semibold text-navy">{normalizedCode}</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-small text-slate-body">
            {isSample ? (
              <div className="space-y-2 rounded-md border border-tint-mid bg-tint-soft p-4">
                <p>
                  <strong className="text-navy">Graduate:</strong> Adaobi Nwosu
                </p>
                <p>
                  <strong className="text-navy">Program:</strong> JavaScript — Intermediate (Weeks
                  7–12)
                </p>
                <p>
                  <strong className="text-navy">Issued By:</strong> Buckle Up Academy
                </p>
                <p>
                  <strong className="text-navy">Status:</strong> Valid &amp; Active
                </p>
              </div>
            ) : (
              <p>
                Public verification queries <code>/api/certificates/verify/{normalizedCode}</code>{" "}
                against the PostgreSQL certificate ledger. Connect your database to verify live
                issued IDs.
              </p>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href="/catalog">Explore Buckle Up Academy Courses</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
