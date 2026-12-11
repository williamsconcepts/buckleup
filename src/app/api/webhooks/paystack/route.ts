import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { verifyPaystackSignature } from "@/lib/payments/paystack";
import { recordAuditLog } from "@/lib/security/audit";
import { finalizeVerifiedPayment, PaymentServiceError } from "@/services/payment.service";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    await recordAuditLog({
      action: "WEBHOOK_INVALID_SIGNATURE",
      entityType: "Payment",
      entityId: "paystack-webhook",
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    });
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: {
    event?: string;
    data?: {
      id?: number;
      reference?: string;
      amount?: number;
      currency?: string;
      status?: string;
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON." }, { status: 400 });
  }

  if (event.event !== "charge.success" || !event.data?.reference) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  try {
    const result = await finalizeVerifiedPayment({
      reference: event.data.reference,
      verifiedAmountKobo: event.data.amount,
      verifiedCurrency: event.data.currency ?? "NGN",
      paystackId: event.data.id ? String(event.data.id) : undefined,
      providerPayload: event.data as unknown as Prisma.InputJsonValue,
    });

    return NextResponse.json({ received: true, ...result }, { status: 200 });
  } catch (error) {
    if (error instanceof PaymentServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
