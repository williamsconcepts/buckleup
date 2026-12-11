import type { Metadata } from "next";
import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import { VerifyCertificateForm } from "@/components/certificates/verify-certificate-form";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description: "Enter a Buckle Up Academy Certificate ID to verify graduate credentials online.",
};

export default function VerifyIndexPage() {
  return (
    <div className="flex min-h-screen flex-col bg-tint-soft">
      <PublicHeader />
      <main className="container flex flex-1 items-center justify-center py-12">
        <VerifyCertificateForm />
      </main>
      <PublicFooter />
    </div>
  );
}
