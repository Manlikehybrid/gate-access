import { getFirebaseDb } from "@/lib/firebase";
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import type { EventRecord, EventsStore } from "./types";

export function createFirestoreEventsStore(): EventsStore {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase not configured");

  const col = collection(db, "events");

  return {
    mode: "firestore",

    async logEvent(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = {
        ...input,
        createdAtMs: createdAt,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(col, payload);
      return { ...(input as Omit<EventRecord, "id" | "createdAt">), id: ref.id, createdAt };
    },

    async listRecentByCreator({ createdBy, limit: lim }) {
      const q = query(
        col,
        where("createdBy", "==", createdBy),
        orderBy("createdAtMs", "desc"),
        limit(lim),
      );
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const createdAt = typeof data.createdAtMs === "number" ? data.createdAtMs : Date.now();
        return {
          id: d.id,
          type: (data.type as EventRecord["type"]) ?? "code_used",
          createdAt,
          createdBy: (data.createdBy as string) ?? null,
          building: (data.building as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          code: (data.code as string) ?? null,
          visitorName: (data.visitorName as string) ?? null,
          peopleCount: (data.peopleCount as number) ?? null,
          message: (data.message as string) ?? null,
        } satisfies EventRecord;
      });
    },

    async listRecent({ limit: lim, building = null }) {
      const q = building
        ? query(col, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(col, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const createdAt = typeof data.createdAtMs === "number" ? data.createdAtMs : Date.now();
        return {
          id: d.id,
          type: (data.type as EventRecord["type"]) ?? "code_used",
          createdAt,
          createdBy: (data.createdBy as string) ?? null,
          building: (data.building as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          code: (data.code as string) ?? null,
          visitorName: (data.visitorName as string) ?? null,
          peopleCount: (data.peopleCount as number) ?? null,
          message: (data.message as string) ?? null,
        } satisfies EventRecord;
      });
    },
  };
}

