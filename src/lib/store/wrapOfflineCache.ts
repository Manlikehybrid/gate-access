import type { AccessStore, VerifyResult } from "@/lib/store/types";
import {
  cacheMarkCancelledOrRevoked,
  cacheMarkUsed,
  cacheUpsert,
  offlineVerifyFromCache,
} from "@/lib/store/offlineCache";

function looksLikeOfflineError(e: unknown) {
  if (!e) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  const msg = e instanceof Error ? e.message.toLowerCase() : String(e).toLowerCase();
  return msg.includes("network") || msg.includes("offline") || msg.includes("unavailable");
}

export function wrapWithOfflineCache(store: AccessStore): AccessStore {
  return {
    ...store,

    async createCode(input) {
      const rec = await store.createCode(input);
      cacheUpsert(rec);
      return rec;
    },

    async verifyCode(input) {
      try {
        const res = await store.verifyCode(input);
        if (res.ok) cacheMarkUsed(res.record.code, res.record.usedAt ?? Date.now());
        return res;
      } catch (e) {
        if (!looksLikeOfflineError(e)) throw e;
        return offlineVerifyFromCache(input.code, input.now);
      }
    },

    async revokeCode(input) {
      const ok = await store.revokeCode(input);
      if (ok) cacheMarkCancelledOrRevoked(input.code, "revoked", input.now ?? Date.now());
      return ok;
    },

    async cancelCode(input) {
      const ok = await store.cancelCode(input);
      if (ok) cacheMarkCancelledOrRevoked(input.code, "cancelled", input.now ?? Date.now());
      return ok;
    },

    async listRecent(input) {
      // passthrough; admin view doesn’t need offline fallback yet
      return store.listRecent(input);
    },

    async listActiveByCreator(input) {
      return store.listActiveByCreator(input);
    },

    async countUsedToday(input) {
      return store.countUsedToday(input);
    },

    async countGeneratedSince(input) {
      return store.countGeneratedSince(input);
    },
  } satisfies AccessStore;
}

