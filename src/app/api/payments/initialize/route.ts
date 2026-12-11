import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireServerUser } from "@/lib/auth/session";
import { AuthorizationError } from "@/lib/auth/rbac";
import { checkRateLimit, RATE_LIMIT_PRESETS } from "@/lib/security/rate-limit";
import { initiateLevelCheckout, PaymentServiceError } from "@/services/payment.service";
import { PricingError } from "@/services/pricing.service";

const CheckoutSchema = z.object({
  courseLevelId: z.string().min(1),
  promoCode: z.string().max(40).optional(),
  // Explicitly stripped / ignored: client can NEVER dictate price
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireServerUser();
    const rate = checkRateLimit(`pay:${user.id}`, RATE_LIMIT_PRESETS.payment);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body: unknown = await request.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
    }

    const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const result = await initiateLevelCheckout({
      userId: user.id,
      userEmail: user.email,
      courseLevelId: parsed.data.courseLevelId,
      promoCode: parsed.data.promoCode,
      callbackUrl: `${baseUrl}/payments?status=verify`,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (
      error instanceof AuthorizationError ||
      error instanceof PaymentServiceError ||
      error instanceof PricingError
    ) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Unable to initialize payment." }, { status: 500 });
  }
}
