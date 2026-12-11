import crypto from "crypto";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export function generatePaymentReference(prefix = "BUA"): string {
  const random = crypto.randomBytes(8).toString("hex").toUpperCase();
  return `${prefix}-${Date.now()}-${random}`;
}

/**
 * Constant-time HMAC-SHA512 verification of Paystack webhook payloads.
 */
export function verifyPaystackSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secretKey = process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY || ""
): boolean {
  if (!rawBody || !signatureHeader || !secretKey) {
    return false;
  }

  const expectedHex = crypto.createHmac("sha512", secretKey).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const providedBuf = Buffer.from(signatureHeader.trim(), "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export interface PaystackInitRequest {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface PaystackInitResponse {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
}

export async function initializePaystackTransaction(
  payload: PaystackInitRequest,
  secretKey = process.env.PAYSTACK_SECRET_KEY
): Promise<PaystackInitResponse> {
  if (!secretKey) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }
  if (!Number.isInteger(payload.amountKobo) || payload.amountKobo <= 0) {
    throw new RangeError("Paystack amountKobo must be a positive integer.");
  }

  const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: payload.email,
      amount: payload.amountKobo,
      currency: "NGN",
      reference: payload.reference,
      callback_url: payload.callbackUrl,
      metadata: payload.metadata ?? {},
    }),
  });

  if (!response.ok) {
    throw new Error(`Paystack initialize failed with HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    status: boolean;
    message?: string;
    data?: { authorization_url: string; access_code: string; reference: string };
  };

  if (!json.status || !json.data) {
    throw new Error(json.message ?? "Paystack initialize returned an error.");
  }

  return {
    authorizationUrl: json.data.authorization_url,
    accessCode: json.data.access_code,
    reference: json.data.reference,
  };
}

export interface PaystackVerifyResult {
  verified: boolean;
  reference: string;
  amountKobo: number;
  currency: string;
  paystackId: string;
  raw: Record<string, unknown>;
}

export async function verifyPaystackTransaction(
  reference: string,
  secretKey = process.env.PAYSTACK_SECRET_KEY
): Promise<PaystackVerifyResult> {
  if (!secretKey) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }

  const response = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Paystack verify failed with HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    status: boolean;
    data?: {
      id: number;
      status: string;
      reference: string;
      amount: number;
      currency: string;
    };
  };

  if (!json.status || !json.data) {
    return {
      verified: false,
      reference,
      amountKobo: 0,
      currency: "NGN",
      paystackId: "",
      raw: json as unknown as Record<string, unknown>,
    };
  }

  return {
    verified: json.data.status === "success",
    reference: json.data.reference,
    amountKobo: json.data.amount,
    currency: json.data.currency,
    paystackId: String(json.data.id),
    raw: json.data as unknown as Record<string, unknown>,
  };
}
