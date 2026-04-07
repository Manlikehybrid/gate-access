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
import type { AmenityBooking, DeliveryRecord, MaintenanceTicket, ServicesStore } from "./types";

export function createFirestoreServicesStore(): ServicesStore {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase not configured");

  const amenitiesCol = collection(db, "amenitiesBookings");
  const maintenanceCol = collection(db, "maintenanceTickets");
  const deliveriesCol = collection(db, "deliveries");

  return {
    mode: "firestore",

    async createAmenityBooking(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = { ...input, createdAtMs: createdAt, createdAt: serverTimestamp() };
      const ref = await addDoc(amenitiesCol, payload);
      return { ...(input as Omit<AmenityBooking, "id" | "createdAt">), id: ref.id, createdAt };
    },

    async listAmenityBookings({ limit: lim, building = null }) {
      const q = building
        ? query(amenitiesCol, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(amenitiesCol, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          amenity: (data.amenity as AmenityBooking["amenity"]) ?? "Gym",
          when: (data.when as string) ?? "",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies AmenityBooking;
      });
    },

    async listAmenityBookingsByCreator({ limit: lim, createdBy }) {
      const q = query(amenitiesCol, where("createdBy", "==", createdBy), orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          amenity: (data.amenity as AmenityBooking["amenity"]) ?? "Gym",
          when: (data.when as string) ?? "",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies AmenityBooking;
      });
    },

    async createMaintenanceTicket(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = {
        ...input,
        status: "open",
        createdAtMs: createdAt,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(maintenanceCol, payload);
      return {
        id: ref.id,
        building: input.building ?? null,
        createdBy: input.createdBy ?? null,
        residentLabel: input.residentLabel ?? null,
        title: input.title,
        location: input.location,
        status: "open",
        createdAt,
      };
    },

    async updateMaintenanceStatus({ id: ticketId, status }) {
      await updateDoc(doc(maintenanceCol, ticketId), { status });
      return true;
    },

    async listMaintenanceTickets({ limit: lim, building = null }) {
      const q = building
        ? query(maintenanceCol, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(maintenanceCol, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          title: (data.title as string) ?? "",
          location: (data.location as string) ?? "",
          status: (data.status as MaintenanceTicket["status"]) ?? "open",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies MaintenanceTicket;
      });
    },

    async listMaintenanceTicketsByCreator({ limit: lim, createdBy }) {
      const q = query(maintenanceCol, where("createdBy", "==", createdBy), orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          residentLabel: (data.residentLabel as string) ?? null,
          title: (data.title as string) ?? "",
          location: (data.location as string) ?? "",
          status: (data.status as MaintenanceTicket["status"]) ?? "open",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies MaintenanceTicket;
      });
    },

    async createDelivery(input) {
      const createdAt = input.createdAt ?? Date.now();
      const payload = {
        ...input,
        status: "arrived",
        createdAtMs: createdAt,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(deliveriesCol, payload);
      return {
        id: ref.id,
        building: input.building ?? null,
        createdBy: input.createdBy ?? null,
        recipient: input.recipient,
        courier: input.courier,
        status: "arrived",
        createdAt,
      };
    },

    async markDeliveryPickedUp({ id: deliveryId }) {
      await updateDoc(doc(deliveriesCol, deliveryId), { status: "picked_up" });
      return true;
    },

    async listDeliveries({ limit: lim, building = null }) {
      const q = building
        ? query(deliveriesCol, where("building", "==", building), orderBy("createdAtMs", "desc"), limit(lim))
        : query(deliveriesCol, orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          recipient: (data.recipient as string) ?? "",
          courier: (data.courier as string) ?? "",
          status: (data.status as DeliveryRecord["status"]) ?? "arrived",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies DeliveryRecord;
      });
    },

    async listDeliveriesByCreator({ limit: lim, createdBy }) {
      const q = query(deliveriesCol, where("createdBy", "==", createdBy), orderBy("createdAtMs", "desc"), limit(lim));
      const snaps = await getDocs(q);
      return snaps.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          building: (data.building as string) ?? null,
          createdBy: (data.createdBy as string) ?? null,
          recipient: (data.recipient as string) ?? "",
          courier: (data.courier as string) ?? "",
          status: (data.status as DeliveryRecord["status"]) ?? "arrived",
          createdAt: (data.createdAtMs as number) ?? Date.now(),
        } satisfies DeliveryRecord;
      });
    },
  };
}

