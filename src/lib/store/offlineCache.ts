import type { AccessCodeRecord, VerifyResult } from "@/lib/store/types";

const KEY = "ga_offline_cache_v1";

type CacheState = {
  updatedAt: number;
  records: Record<string, AccessCodeRecord>;
};

function normalize(code: string) {
  return code.trim().toUpperCase();
}

function load(): CacheState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { updatedAt: Date.now(), records: {} };
    const parsed = JSON.parse(raw) as CacheState;
    if (!parsed || typeof parsed !== "object") return { updatedAt: Date.now(), records: {} };
    if (!parsed.records || typeof parsed.records !== "object") return { updatedAt: Date.now(), records: {} };
    return parsed;
  } catch {
    return { updatedAt: Date.now(), records: {} };
  }
}

function save(state: CacheState) {
  localStorage.setItem(KEY, JSON.stringify({ ...state, updatedAt: Date.now() }));
}

export function cacheUpsert(record: AccessCodeRecord) {
  const state = load();
  state.records[normalize(record.code)] = record;

  // soft cap
  const codes = Object.keys(state.records);
  if (codes.length > 250) {
    const sorted = codes
      .map((c) => state.records[c]!)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 200);
    state.records = Object.fromEntries(sorted.map((r) => [normalize(r.code), r]));
  }

  save(state);
}

export function cacheGet(code: string): AccessCodeRecord | null {
  const state = load();
  return state.records[normalize(code)] ?? null;
}

export function cacheMarkUsed(code: string, usedAt: number) {
  const state = load();
  const key = normalize(code);
  const rec = state.records[key];
  if (!rec) return;
  state.records[key] = { ...rec, status: "used", usedAt };
  save(state);
}

export function cacheMarkCancelledOrRevoked(code: string, status: "cancelled" | "revoked", at: number) {
  const state = load();
  const key = normalize(code);
  const rec = state.records[key];
  if (!rec) return;
  state.records[key] = { ...rec, status, revokedAt: at, expiresAt: Math.min(rec.expiresAt, at) };
  save(state);
}

export function offlineVerifyFromCache(code: string, now = Date.now()): VerifyResult {
  const rec = cacheGet(code);
  if (!rec) return { ok: false, reason: "invalid" };
  if (rec.status === "cancelled") return { ok: false, reason: "cancelled" };
  if (rec.status === "revoked") return { ok: false, reason: "expired" };
  if (now > rec.expiresAt) return { ok: false, reason: "expired" };
  if (rec.status === "used") return { ok: false, reason: "used" };
  const updated: AccessCodeRecord = { ...rec, status: "used", usedAt: now };
  cacheUpsert(updated);
  return { ok: true, record: updated };
}

