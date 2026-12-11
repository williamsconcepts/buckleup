import { PublicFooter, PublicHeader } from "@/components/layout/portal-shell";
import { VerifyCertificateForm } from "@/components/certificates/verify-certificate-form";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ certId: string }>;
}) {
  const { certId } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-tint-soft">
      <PublicHeader />
      <main className="container flex flex-1 items-center justify-center py-12">
        <VerifyCertificateForm initialCode={certId.trim().toUpperCase()} />
      </main>
      <PublicFooter />
    </div>
  );
}
