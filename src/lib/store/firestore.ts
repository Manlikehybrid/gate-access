import { getFirebaseDb } from "@/lib/firebase";
import { startOfLocalDayMs } from "@/lib/time";
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  query,
  runTransaction,
  serverTimestamp,
  where,
  getCountFromServer,
  getDocs,
  limit as fsLimit,
  orderBy,
} from "firebase/firestore";
import type { AccessCodeRecord, AccessStore, VerifyResult } from "./types";

function normalizeCode(code: string) {
  return code.trim().toUpperCase();
}

function toRecord(data: Record<string, unknown>, code: string): AccessCodeRecord {
  const createdAt =
    typeof data.createdAtMs === "number"
      ? data.createdAtMs
      : data.createdAt instanceof Timestamp
        ? data.createdAt.toMillis()
        : Date.now();
  const expiresAt = data.expiresAt instanceof Timestamp ? data.expiresAt.toMillis() : Date.now();
  const usedAt = data.usedAt instanceof Timestamp ? data.usedAt.toMillis() : null;
  const revokedAt = data.revokedAt instanceof Timestamp ? data.revokedAt.toMillis() : null;
  const status =
    data.status === "used"
      ? "used"
      : data.status === "revoked"
        ? "revoked"
        : data.status === "cancelled"
          ? "cancelled"
          : "unused";
  const createdBy = typeof data.createdBy === "string" ? data.createdBy : null;
  const building = typeof data.building === "string" ? data.building : null;
  const residentLabel = typeof data.residentLabel === "string" ? data.residentLabel : null;
  const visitorName = typeof data.visitorName === "string" ? data.visitorName : null;
  const peopleCount = typeof data.peopleCount === "number" ? data.peopleCount : null;
  return {
    code,
    status,
    createdAt,
    expiresAt,
    usedAt,
    revokedAt,
    createdBy,
    building,
    residentLabel,
    visitorName,
    peopleCount,
  };
}

export function createFirestoreStore(): AccessStore {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase not configured");

  const codesCol = collection(db, "accessCodes");

  return {
    mode: "firestore",

    async createCode({
      code,
      expiresAt,
      createdBy = null,
      building = null,
      residentLabel = null,
      visitorName = null,
      peopleCount = null,
    }) {
      const normalized = normalizeCode(code);
      const ref = doc(codesCol, normalized);
      const createdAtMs = Date.now();
      if (!visitorName || !visitorName.trim()) throw new Error("visitorName is required");
      const payload = {
        code: normalized,
        status: "unused" as const,
        createdAt: serverTimestamp(),
        createdAtMs,
        expiresAt: Timestamp.fromMillis(expiresAt),
        usedAt: null,
        revokedAt: null,
        createdBy,
        building,
        residentLabel,
        visitorName: visitorName.trim(),
        peopleCount,
      };

      await runTransaction(db, async (tx) => {
        tx.set(ref, payload, { merge: false });
      });

      const snap = await getDoc(ref);
      const data = snap.data() as Record<string, unknown> | undefined;
      return toRecord(data ?? payload, normalized);
    },

    async verifyCode({ code, now }) {
      const normalized = normalizeCode(code);
      const t = now ?? Date.now();
      const ref = doc(codesCol, normalized);

      const result = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) return { ok: false, reason: "invalid" } as const;

        const data = snap.data() as Record<string, unknown>;
        const rec = toRecord(data, normalized);

        if (rec.status === "cancelled") return { ok: false, reason: "cancelled" } as const;
        if (rec.status === "revoked") return { ok: false, reason: "expired" } as const;
        if (t > rec.expiresAt) return { ok: false, reason: "expired" } as const;
        if (rec.status === "used") return { ok: false, reason: "used" } as const;

        tx.update(ref, { status: "used", usedAt: Timestamp.fromMillis(t) });
        return { ok: true, record: { ...rec, status: "used", usedAt: t } } as const;
      });

      return result satisfies VerifyResult;
    },

    async countUsedToday({ now } = {}) {
      const t = now ?? Date.now();
      const start = startOfLocalDayMs(new Date(t));
      const q = query(
        codesCol,
        where("status", "==", "used"),
        where("usedAt", ">=", Timestamp.fromMillis(start)),
      );
      const agg = await getCountFromServer(q);
      return agg.data().count;
    },

    async countGeneratedSince({ since }) {
      const q = query(codesCol, where("createdAtMs", ">=", since));
      const agg = await getCountFromServer(q);
      return agg.data().count;
    },

    async listRecent({ limit, now, building = null, createdBy = null }) {
      const t = now ?? Date.now();
      const q = query(codesCol, orderBy("createdAtMs", "desc"), fsLimit(Math.max(limit, 30)));
      const snaps = await getDocs(q);
      const records = snaps.docs.map((d) => toRecord(d.data() as Record<string, unknown>, d.id));
      return records
        .filter((r) => (building ? r.building === building : true))
        .filter((r) => (createdBy ? r.createdBy === createdBy : true))
        .slice(0, limit)
        .map((r) => (r.status === "unused" && t > r.expiresAt ? { ...r } : r));
    },

    async listActiveByCreator({ createdBy, now } = { createdBy: "" }) {
      const t = now ?? Date.now();
      const q = query(
        codesCol,
        where("createdBy", "==", createdBy),
        where("status", "==", "unused"),
        where("expiresAt", ">=", Timestamp.fromMillis(t)),
        orderBy("expiresAt", "desc"),
        fsLimit(30),
      );
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => toRecord(d.data() as Record<string, unknown>, d.id));
    },

    async revokeCode({ code, now }) {
      const normalized = normalizeCode(code);
      const t = now ?? Date.now();
      const ref = doc(codesCol, normalized);

      const ok = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) return false;
        const data = snap.data() as Record<string, unknown>;
        const rec = toRecord(data, normalized);
        if (rec.status === "used") return false;
        tx.update(ref, { status: "revoked", revokedAt: Timestamp.fromMillis(t), expiresAt: Timestamp.fromMillis(Math.min(rec.expiresAt, t)) });
        return true;
      });
      return ok;
    },

    async cancelCode({ code, now }) {
      const normalized = normalizeCode(code);
      const t = now ?? Date.now();
      const ref = doc(codesCol, normalized);

      const ok = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) return false;
        const data = snap.data() as Record<string, unknown>;
        const rec = toRecord(data, normalized);
        if (rec.status === "used") return false;
        tx.update(ref, {
          status: "cancelled",
          revokedAt: Timestamp.fromMillis(t),
          expiresAt: Timestamp.fromMillis(Math.min(rec.expiresAt, t)),
        });
        return true;
      });
      return ok;
    },
  };
}

