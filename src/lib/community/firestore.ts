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
import type { Announcement, CommunityStore, GuestStay, ParkingReservation } from "./types";

export function createFirestoreCommunityStore(): CommunityStore {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase not configured");

  const announcementsCol = collection(db, "announcements");
  const parkingCol = collection(db, "parkingReservations");
  const staysCol = collection(db, "guestStays");

  return {
    mode: "firestore",

    async createAnnouncement(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = { ...input, createdAtMs: createdAt, createdAt: serverTimestamp() };
      const ref = await addDoc(announcementsCol, payload);
      return { ...(input as Omit<Announcement, "id" | "createdAt">), id: ref.id, createdAt };
    },

    async listAnnouncements({ limit: lim, building = null }) {
      const q = building
        ? query(announcementsCol, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(announcementsCol, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          title: (data.title as string) ?? "",
          body: (data.body as string) ?? "",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies Announcement;
      });
    },

    async createParkingReservation(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = { ...input, createdAtMs: createdAt, createdAt: serverTimestamp() };
      const ref = await addDoc(parkingCol, payload);
      return { ...(input as Omit<ParkingReservation, "id" | "createdAt">), id: ref.id, createdAt };
    },

    async listParkingReservations({ limit: lim, building = null }) {
      const q = building
        ? query(parkingCol, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(parkingCol, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          bay: (data.bay as string) ?? "",
          plate: (data.plate as string) ?? "",
          from: (data.from as number) ?? Date.now(),
          to: (data.to as number) ?? Date.now(),
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies ParkingReservation;
      });
    },

    async createGuestStay(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = { ...input, createdAtMs: createdAt, createdAt: serverTimestamp() };
      const ref = await addDoc(staysCol, payload);
      return { ...(input as Omit<GuestStay, "id" | "createdAt">), id: ref.id, createdAt };
    },

    async listGuestStays({ limit: lim, building = null }) {
      const q = building
        ? query(staysCol, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(staysCol, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          unit: (data.unit as string) ?? "",
          guestName: (data.guestName as string) ?? "",
          from: (data.from as number) ?? Date.now(),
          to: (data.to as number) ?? Date.now(),
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies GuestStay;
      });
    },
  };
}

