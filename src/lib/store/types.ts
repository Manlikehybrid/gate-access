export type AccessCodeStatus = "unused" | "used" | "revoked" | "cancelled";

export type AccessCodeRecord = {
  code: string;
  status: AccessCodeStatus;
  createdAt: number; // ms
  expiresAt: number; // ms
  usedAt?: number | null; // ms
  revokedAt?: number | null; // ms
  createdBy?: string | null; // resident/client id (local)
  building?: string | null;
  residentLabel?: string | null;
  visitorName?: string | null;
  peopleCount?: number | null;
};

export type VerifyResult =
  | { ok: true; record: AccessCodeRecord }
  | {
      ok: false;
      reason: "invalid" | "expired" | "used" | "cancelled";
    };

export type AccessStore = {
  mode: "firestore" | "mock";
  createCode(input: {
    code: string;
    expiresAt: number;
    createdBy?: string | null;
    building?: string | null;
    residentLabel?: string | null;
    visitorName?: string | null;
    peopleCount?: number | null;
  }): Promise<AccessCodeRecord>;
  verifyCode(input: { code: string; now?: number }): Promise<VerifyResult>;
  countUsedToday(input?: { now?: number }): Promise<number>;
  countGeneratedSince(input: { since: number; now?: number }): Promise<number>;
  listRecent(input: {
    limit: number;
    now?: number;
    building?: string | null;
    createdBy?: string | null;
  }): Promise<AccessCodeRecord[]>;
  listActiveByCreator(input: { createdBy: string; now?: number }): Promise<AccessCodeRecord[]>;
  revokeCode(input: { code: string; now?: number }): Promise<boolean>;
  cancelCode(input: { code: string; now?: number; cancelledBy?: string | null }): Promise<boolean>;
};

