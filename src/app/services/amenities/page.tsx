"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getServicesStore } from "@/lib/services";
import { getEventsStore } from "@/lib/events";
import { getOrCreateResidentId } from "@/lib/residentId";
import type { AmenityBooking } from "@/lib/services/types";

export default function AmenitiesPage() {
  const store = React.useMemo(() => getServicesStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [amenity, setAmenity] = React.useState<AmenityBooking["amenity"]>("Gym");
  const [when, setWhen] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [residentLabel, setResidentLabel] = React.useState("");
  const [rows, setRows] = React.useState<AmenityBooking[]>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listAmenityBookings({ limit: 25, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!when.trim()) return;
    const rec = await store.createAmenityBooking({
      amenity,
      when: when.trim(),
      building: building.trim() || null,
      createdBy: getOrCreateResidentId(),
      residentLabel: residentLabel.trim() || null,
    });
    void events.logEvent({
      type: "amenity_booked",
      building: rec.building ?? null,
      residentLabel: rec.residentLabel ?? null,
      message: `Amenity booked: ${rec.amenity} • ${rec.when}`,
    });
    setWhen("");
    await refresh();
  }

  return (
    <AppShell title="Amenities" subtitle="Phase 2 module (local demo storage for now).">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">New booking</div>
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
            <select
              value={amenity}
              onChange={(e) => setAmenity(e.target.value as AmenityBooking["amenity"])}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
            >
              <option>Gym</option>
              <option>Pool</option>
              <option>Clubhouse</option>
            </select>
            <input
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="e.g. Sat 10:00–11:00"
            />
            <Button onClick={create} disabled={!when.trim()}>
              Create booking
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
          <div className="mt-3 text-xs text-white/45">
            Next step: move bookings into Firestore with per-building rules.
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Recent bookings</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No bookings yet.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="font-bold">{r.amenity}</div>
                  <div className="mt-1 text-sm text-white/70">{r.when}</div>
                  <div className="mt-1 text-xs text-white/55">
                    {r.building ? `${r.building} • ` : ""}
                    {r.residentLabel ?? "—"}
                  </div>
                  <div className="mt-1 text-xs text-white/45">{new Date(r.createdAt).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

