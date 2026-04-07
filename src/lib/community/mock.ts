import type { Announcement, CommunityStore, GuestStay, ParkingReservation } from "./types";

const K_AN = "ga_comm_announcements_v1";
const K_PR = "ga_comm_parking_v1";
const K_GS = "ga_comm_stays_v1";

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save<T>(key: string, rows: T[]) {
  localStorage.setItem(key, JSON.stringify(rows));
}

function id(prefix: string) {
  const b = new Uint8Array(8);
  crypto.getRandomValues(b);
  return `${prefix}_${Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("")}_${Date.now()}`;
}

export function createMockCommunityStore(): CommunityStore {
  return {
    mode: "mock",

    async createAnnouncement(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: Announcement = { ...input, id: id("an"), createdAt };
      const rows = load<Announcement>(K_AN);
      const next = [rec, ...rows].slice(0, 200);
      save(K_AN, next);
      return rec;
    },

    async listAnnouncements({ limit, building = null }) {
      const rows = load<Announcement>(K_AN);
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async createParkingReservation(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: ParkingReservation = { ...input, id: id("pr"), createdAt };
      const rows = load<ParkingReservation>(K_PR);
      const next = [rec, ...rows].slice(0, 200);
      save(K_PR, next);
      return rec;
    },

    async listParkingReservations({ limit, building = null }) {
      const rows = load<ParkingReservation>(K_PR);
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async createGuestStay(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: GuestStay = { ...input, id: id("gs"), createdAt };
      const rows = load<GuestStay>(K_GS);
      const next = [rec, ...rows].slice(0, 200);
      save(K_GS, next);
      return rec;
    },

    async listGuestStays({ limit, building = null }) {
      const rows = load<GuestStay>(K_GS);
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },
  };
}

