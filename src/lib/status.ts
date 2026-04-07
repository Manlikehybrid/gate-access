import type { AccessCodeRecord, AccessCodeStatus } from "@/lib/store/types";

export type DerivedStatus = AccessCodeStatus | "expired";

export function deriveStatus(record: AccessCodeRecord, now = Date.now()): DerivedStatus {
  if (record.status === "used") return "used";
  if (record.status === "revoked") return "revoked";
  if (record.status === "cancelled") return "cancelled";
  if (now > record.expiresAt) return "expired";
  return "unused";
}

