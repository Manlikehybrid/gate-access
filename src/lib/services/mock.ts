import type { AmenityBooking, DeliveryRecord, MaintenanceTicket, ServicesStore } from "./types";

const K_A = "ga_services_amenities_v1";
const K_M = "ga_services_maintenance_v1";
const K_D = "ga_services_deliveries_v1";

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

export function createMockServicesStore(): ServicesStore {
  return {
    mode: "mock",

    async createAmenityBooking(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: AmenityBooking = { ...input, id: id("ab"), createdAt };
      const rows = load<AmenityBooking>(K_A);
      const next = [rec, ...rows].slice(0, 200);
      save(K_A, next);
      return rec;
    },

    async listAmenityBookings({ limit, building = null }) {
      const rows = load<AmenityBooking>(K_A);
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async listAmenityBookingsByCreator({ limit, createdBy }) {
      const rows = load<AmenityBooking>(K_A);
      return rows
        .filter((r) => r.createdBy === createdBy)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async createMaintenanceTicket(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: MaintenanceTicket = {
        id: id("mt"),
        building: input.building ?? null,
        createdBy: input.createdBy ?? null,
        residentLabel: input.residentLabel ?? null,
        title: input.title,
        location: input.location,
        status: "open",
        createdAt,
      };
      const rows = load<MaintenanceTicket>(K_M);
      const next = [rec, ...rows].slice(0, 250);
      save(K_M, next);
      return rec;
    },

    async updateMaintenanceStatus({ id: ticketId, status }) {
      const rows = load<MaintenanceTicket>(K_M);
      const idx = rows.findIndex((r) => r.id === ticketId);
      if (idx < 0) return false;
      rows[idx] = { ...rows[idx]!, status };
      save(K_M, rows);
      return true;
    },

    async listMaintenanceTickets({ limit, building = null }) {
      const rows = load<MaintenanceTicket>(K_M);
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async listMaintenanceTicketsByCreator({ limit, createdBy }) {
      const rows = load<MaintenanceTicket>(K_M);
      return rows
        .filter((r) => r.createdBy === createdBy)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async createDelivery(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: DeliveryRecord = {
        id: id("dr"),
        building: input.building ?? null,
        createdBy: input.createdBy ?? null,
        recipient: input.recipient,
        courier: input.courier,
        status: "arrived",
        createdAt,
      };
      const rows = load<DeliveryRecord>(K_D);
      const next = [rec, ...rows].slice(0, 250);
      save(K_D, next);
      return rec;
    },

    async markDeliveryPickedUp({ id: deliveryId }) {
      const rows = load<DeliveryRecord>(K_D);
      const idx = rows.findIndex((r) => r.id === deliveryId);
      if (idx < 0) return false;
      rows[idx] = { ...rows[idx]!, status: "picked_up" };
      save(K_D, rows);
      return true;
    },

    async listDeliveries({ limit, building = null }) {
      const rows = load<DeliveryRecord>(K_D);
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async listDeliveriesByCreator({ limit, createdBy }) {
      const rows = load<DeliveryRecord>(K_D);
      return rows
        .filter((r) => r.createdBy === createdBy)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },
  };
}

