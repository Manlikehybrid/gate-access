"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getCommunityStore } from "@/lib/community";
import { getEventsStore } from "@/lib/events";

function toMsFromLocalDateTime(v: string) {
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d.getTime() : Date.now();
}

export default function ParkingPage() {
  const store = React.useMemo(() => getCommunityStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [building, setBuilding] = React.useState("");
  const [residentLabel, setResidentLabel] = React.useState("");
  const [bay, setBay] = React.useState("");
  const [plate, setPlate] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [rows, setRows] = React.useState<Array<{ id: string; building?: string | null; residentLabel?: string | null; bay: string; plate: string; from: number; to: number; createdAt: number }>>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listParkingReservations({ limit: 25, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!bay.trim() || !plate.trim() || !from || !to) return;
    const rec = await store.createParkingReservation({
      building: building.trim() || null,
      residentLabel: residentLabel.trim() || null,
      bay: bay.trim(),
      plate: plate.trim().toUpperCase(),
      from: toMsFromLocalDateTime(from),
      to: toMsFromLocalDateTime(to),
    });
    void events.logEvent({
      type: "parking_reserved",
      building: rec.building ?? null,
      residentLabel: rec.residentLabel ?? null,
      message: `Parking reserved: ${rec.bay} • ${rec.plate}`,
    });
    setBay("");
    setPlate("");
    await refresh();
  }

  return (
    <AppShell title="Parking" subtitle="Phase 3 foundation (reserve/validate parking).">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">New reservation</div>
          <div className="mt-4 grid gap-2">
            <input
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Building (optional)"
            />
            <input
              value={residentLabel}
              onChange={(e) => setResidentLabel(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Resident label (optional)"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={bay}
                onChange={(e) => setBay(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="Bay (e.g. P12)"
              />
              <input
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="Plate (e.g. ABC123)"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="datetime-local"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
              <input
                type="datetime-local"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
            </div>
            <Button onClick={create} disabled={!bay.trim() || !plate.trim() || !from || !to}>
              Reserve
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Reservations</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No reservations yet.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-lg font-extrabold">{r.bay}</div>
                      <div className="mt-1 text-sm text-white/75">{r.plate}</div>
                      <div className="mt-1 text-xs text-white/55">
                        {r.building ? `${r.building} • ` : ""}
                        {r.residentLabel ?? "—"}
                      </div>
                      <div className="mt-1 text-xs text-white/50">
                        {new Date(r.from).toLocaleString()} → {new Date(r.to).toLocaleString()}
                      </div>
                    </div>
                    <span className="rounded-2xl bg-emerald-500/12 px-3 py-2 text-xs font-bold text-emerald-50 ring-1 ring-emerald-400/25">
                      RESERVED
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

