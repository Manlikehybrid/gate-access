import type { ConciergeRequest, LuxuryStore } from "./types";

const KEY = "ga_luxury_concierge_v1";

function load(): ConciergeRequest[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ConciergeRequest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(rows: ConciergeRequest[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
}

function id() {
  const b = new Uint8Array(8);
  crypto.getRandomValues(b);
  return `cr_${Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("")}_${Date.now()}`;
}

export function createMockLuxuryStore(): LuxuryStore {
  return {
    mode: "mock",

    async createConciergeRequest(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: ConciergeRequest = {
        id: id(),
        building: input.building ?? null,
        createdBy: input.createdBy ?? null,
        residentLabel: input.residentLabel ?? null,
        category: input.category,
        details: input.details,
        assignee: input.assignee ?? null,
        status: "new",
        createdAt,
      };
      const rows = load();
      const next = [rec, ...rows].slice(0, 250);
      save(next);
      return rec;
    },

    async updateConciergeStatus({ id: reqId, status }) {
      const rows = load();
      const idx = rows.findIndex((r) => r.id === reqId);
      if (idx < 0) return false;
      rows[idx] = { ...rows[idx]!, status };
      save(rows);
      return true;
    },

    async assignConcierge({ id: reqId, assignee }) {
      const rows = load();
      const idx = rows.findIndex((r) => r.id === reqId);
      if (idx < 0) return false;
      rows[idx] = { ...rows[idx]!, assignee };
      save(rows);
      return true;
    },

    async listConciergeRequests({ limit, building = null }) {
      const rows = load();
      return rows
        .filter((r) => (building ? r.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async listConciergeRequestsByCreator({ limit, createdBy }) {
      const rows = load();
      return rows
        .filter((r) => r.createdBy === createdBy)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },
  };
}

