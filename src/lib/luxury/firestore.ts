import { getFirebaseDb } from "@/lib/firebase";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import type { ConciergeRequest, LuxuryStore } from "./types";

export function createFirestoreLuxuryStore(): LuxuryStore {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase not configured");

  const col = collection(db, "conciergeRequests");

  return {
    mode: "firestore",

    async createConciergeRequest(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = {
        ...input,
        status: "new",
        assignee: input.assignee ?? null,
        createdAtMs: createdAt,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(col, payload);
      return {
        id: ref.id,
        building: input.building ?? null,
        createdBy: input.createdBy ?? null,
        residentLabel: input.residentLabel ?? null,
        category: input.category,
        details: input.details,
        assignee: input.assignee ?? null,
        status: "new",
        createdAt,
      } satisfies ConciergeRequest;
    },

    async updateConciergeStatus({ id: reqId, status }) {
      await updateDoc(doc(col, reqId), { status });
      return true;
    },

    async assignConcierge({ id: reqId, assignee }) {
      await updateDoc(doc(col, reqId), { assignee });
      return true;
    },

    async listConciergeRequests({ limit: lim, building = null }) {
      const q = building
        ? query(col, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(col, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          category: (data.category as ConciergeRequest["category"]) ?? "concierge",
          details: (data.details as string) ?? "",
          assignee: (data.assignee as string) ?? null,
          status: (data.status as ConciergeRequest["status"]) ?? "new",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies ConciergeRequest;
      });
    },

    async listConciergeRequestsByCreator({ limit: lim, createdBy }) {
      const q = query(col, where("createdBy", "==", createdBy), orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          category: (data.category as ConciergeRequest["category"]) ?? "concierge",
          details: (data.details as string) ?? "",
          assignee: (data.assignee as string) ?? null,
          status: (data.status as ConciergeRequest["status"]) ?? "new",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies ConciergeRequest;
      });
    },
  };
}

