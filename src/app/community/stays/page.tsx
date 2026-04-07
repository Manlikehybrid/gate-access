"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getCommunityStore } from "@/lib/community";
import { getEventsStore } from "@/lib/events";

function toMsFromLocalDate(v: string) {
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d.getTime() : Date.now();
}

export default function StaysPage() {
  const store = React.useMemo(() => getCommunityStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [building, setBuilding] = React.useState("");
  const [unit, setUnit] = React.useState("");
  const [guestName, setGuestName] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [rows, setRows] = React.useState<Array<{ id: string; building?: string | null; unit: string; guestName: string; from: number; to: number; createdAt: number }>>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listGuestStays({ limit: 25, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!unit.trim() || !guestName.trim() || !from || !to) return;
    const rec = await store.createGuestStay({
      building: building.trim() || null,
      unit: unit.trim(),
      guestName: guestName.trim(),
      from: toMsFromLocalDate(from),
      to: toMsFromLocalDate(to),
    });
    void events.logEvent({
      type: "guest_stay_created",
      building: rec.building ?? null,
      message: `Guest stay created: ${rec.guestName} • ${rec.unit}`,
    });
    setUnit("");
    setGuestName("");
    await refresh();
  }

  return (
    <AppShell title="Guest stays" subtitle="Phase 3 foundation (short-term rental & guest management).">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">New stay</div>
          <div className="mt-4 grid gap-2">
            <input
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Building (optional)"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="Unit (e.g. 12B)"
              />
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="Guest name"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
            </div>
            <Button onClick={create} disabled={!unit.trim() || !guestName.trim() || !from || !to}>
              Create stay
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Stays</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No stays yet.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-lg font-extrabold">{r.guestName}</div>
                      <div className="mt-1 text-sm text-white/75">{r.unit}</div>
                      <div className="mt-1 text-xs text-white/55">{r.building ?? "—"}</div>
                      <div className="mt-1 text-xs text-white/50">
                        {new Date(r.from).toLocaleDateString()} → {new Date(r.to).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="rounded-2xl bg-violet-500/12 px-3 py-2 text-xs font-bold text-violet-50 ring-1 ring-violet-400/25">
                      STAY
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

