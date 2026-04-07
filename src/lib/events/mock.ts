import type { EventRecord, EventsStore } from "./types";

const KEY = "ga_events_v1";

function load(): EventRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EventRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(rows: EventRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
}

function id() {
  const b = new Uint8Array(10);
  crypto.getRandomValues(b);
  return `e_${Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

export function createMockEventsStore(): EventsStore {
  return {
    mode: "mock",

    async logEvent(input) {
      const createdAt = input.createdAt ?? Date.now();
      const rec: EventRecord = { ...input, id: id(), createdAt };
      const rows = load();
      const next = [rec, ...rows].slice(0, 300);
      save(next);
      return rec;
    },

    async listRecentByCreator({ createdBy, limit }) {
      const rows = load();
      return rows
        .filter((e) => e.createdBy === createdBy)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },

    async listRecent({ limit, building = null }) {
      const rows = load();
      return rows
        .filter((e) => (building ? e.building === building : true))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },
  };
}

