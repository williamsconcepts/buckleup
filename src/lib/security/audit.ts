import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export interface AuditEntryInput {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}

const HIGH_RISK_ACTIONS = new Set([
  "AUTH_ACCOUNT_LOCKED",
  "PAYMENT_AMOUNT_MISMATCH",
  "WEBHOOK_INVALID_SIGNATURE",
  "ROLE_CHANGED",
  "PRICE_RULE_UPDATED",
  "PRICE_CHANGED",
  "ADMIN_MANUAL_GRANT",
  "PAYMENT_REFUNDED",
]);

export function isHighRiskAuditAction(action: string): boolean {
  return HIGH_RISK_ACTIONS.has(action);
}

export async function recordAuditLog(entry: AuditEntryInput): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorId: entry.actorId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      metadata: entry.metadata ?? undefined,
      ipAddress: entry.ipAddress ?? null,
      userAgent: entry.userAgent ?? null,
    },
  });

  if (isHighRiskAuditAction(entry.action)) {
    console.warn("[SECURITY_ALERT]", {
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      actorId: entry.actorId ?? "anonymous",
      timestamp: new Date().toISOString(),
    });
  }
}
