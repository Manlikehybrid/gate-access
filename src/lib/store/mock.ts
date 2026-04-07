import { startOfLocalDayMs } from "@/lib/time";
import type { AccessCodeRecord, AccessStore, VerifyResult } from "./types";

const LS_KEY = "ga_access_codes_v1";

function load(): AccessCodeRecord[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AccessCodeRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function save(records: AccessCodeRecord[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(records));
}

function normalizeCode(code: string) {
  return code.trim().toUpperCase();
}

export function createMockStore(): AccessStore {
  return {
    mode: "mock",
    async createCode({
      code,
      expiresAt,
      createdBy = null,
      building = null,
      residentLabel = null,
      visitorName = null,
      peopleCount = null,
    }) {
      const now = Date.now();
      if (!visitorName || !visitorName.trim()) {
        throw new Error("visitorName is required");
      }
      const record: AccessCodeRecord = {
        code: normalizeCode(code),
        status: "unused",
        createdAt: now,
        expiresAt,
        usedAt: null,
        revokedAt: null,
        createdBy,
        building,
        residentLabel,
        visitorName: visitorName.trim(),
        peopleCount,
      };

      const records = load();
      const filtered = records.filter((r) => r.code !== record.code);
      filtered.unshift(record);
      save(filtered.slice(0, 200));
      return record;
    },

    async verifyCode({ code, now }) {
      const t = now ?? Date.now();
      const needle = normalizeCode(code);
      const records = load();
      const idx = records.findIndex((r) => r.code === needle);
      if (idx < 0) return { ok: false, reason: "invalid" } satisfies VerifyResult;

      const rec = records[idx]!;
      if (rec.status === "cancelled") return { ok: false, reason: "cancelled" } satisfies VerifyResult;
      if (rec.status === "revoked") return { ok: false, reason: "expired" } satisfies VerifyResult;
      if (t > rec.expiresAt) return { ok: false, reason: "expired" } satisfies VerifyResult;
      if (rec.status === "used") return { ok: false, reason: "used" } satisfies VerifyResult;

      const updated: AccessCodeRecord = { ...rec, status: "used", usedAt: t };
      records[idx] = updated;
      save(records);
      return { ok: true, record: updated };
    },

    async countUsedToday({ now } = {}) {
      const t = now ?? Date.now();
      const start = startOfLocalDayMs(new Date(t));
      const records = load();
      return records.filter((r) => r.status === "used" && (r.usedAt ?? 0) >= start).length;
    },

    async countGeneratedSince({ since, now }: { since: number; now?: number }) {
      const t = now ?? Date.now();
      const records = load();
      return records.filter((r) => r.createdAt >= since && r.createdAt <= t).length;
    },

    async listRecent({ limit, now, building = null, createdBy = null }) {
      const t = now ?? Date.now();
      const records = load();
      return records
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt)
        .filter((r) => (building ? r.building === building : true))
        .filter((r) => (createdBy ? r.createdBy === createdBy : true))
        .slice(0, limit)
        .map((r) => (r.status === "unused" && t > r.expiresAt ? { ...r } : r));
    },

    async listActiveByCreator({ createdBy, now } = { createdBy: "" }) {
      const t = now ?? Date.now();
      const records = load();
      return records
        .filter((r) => r.createdBy === createdBy && r.status === "unused" && t <= r.expiresAt)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 30);
    },

    async revokeCode({ code, now }) {
      const t = now ?? Date.now();
      const needle = normalizeCode(code);
      const records = load();
      const idx = records.findIndex((r) => r.code === needle);
      if (idx < 0) return false;
      const rec = records[idx]!;
      if (rec.status === "used") return false;
      const updated: AccessCodeRecord = {
        ...rec,
        status: "revoked",
        revokedAt: t,
        expiresAt: Math.min(rec.expiresAt, t),
      };
      records[idx] = updated;
      save(records);
      return true;
    },

    async cancelCode({ code, now }) {
      const t = now ?? Date.now();
      const needle = normalizeCode(code);
      const records = load();
      const idx = records.findIndex((r) => r.code === needle);
      if (idx < 0) return false;
      const rec = records[idx]!;
      if (rec.status === "used") return false;
      const updated: AccessCodeRecord = {
        ...rec,
        status: "cancelled",
        revokedAt: t,
        expiresAt: Math.min(rec.expiresAt, t),
      };
      records[idx] = updated;
      save(records);
      return true;
    },
  };
}

