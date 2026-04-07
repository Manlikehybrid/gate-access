"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getCommunityStore } from "@/lib/community";
import { getEventsStore } from "@/lib/events";
import type { Announcement, GuestStay, ParkingReservation } from "@/lib/community/types";
import { Activity, RefreshCcw } from "lucide-react";

export default function AdminCommunityOpsPage() {
  const store = React.useMemo(() => getCommunityStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [building, setBuilding] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [parking, setParking] = React.useState<ParkingReservation[]>([]);
  const [stays, setStays] = React.useState<GuestStay[]>([]);

  async function refresh() {
    setBusy(true);
    try {
      const b = building.trim() || null;
      const [a, p, s] = await Promise.all([
        store.listAnnouncements({ limit: 10, building: b }),
        store.listParkingReservations({ limit: 10, building: b }),
        store.listGuestStays({ limit: 10, building: b }),
      ]);
      setAnnouncements(a);
      setParking(p);
      setStays(s);
    } finally {
      setBusy(false);
    }
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppShell title="Community Ops" subtitle="Admin view for announcements, parking, and stays.">
      <div className="grid gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              <Activity className="size-4 text-indigo-200" />
              Overview
            </div>
            <Button variant="secondary" onClick={refresh} disabled={busy}>
              <RefreshCcw className="size-4" />
              Refresh
            </Button>
          </div>
          <div className="mt-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <div className="text-xs font-semibold uppercase tracking-widest text-white/55">Building</div>
            <input
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Optional filter"
            />
            <div className="mt-2 text-xs text-white/45">Press refresh after changing.</div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Announcements</div>
            <div className="mt-4 grid gap-2">
              {announcements.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                  None
                </div>
              ) : (
                announcements.map((a) => (
                  <div key={a.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="font-bold">{a.title}</div>
                    <div className="mt-2 text-xs text-white/55 line-clamp-3">{a.body}</div>
                    <div className="mt-2 text-xs text-white/45">
                      {a.building ? `${a.building} • ` : ""}
                      {new Date(a.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Parking</div>
            <div className="mt-4 grid gap-2">
              {parking.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                  None
                </div>
              ) : (
                parking.map((p) => (
                  <div key={p.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="font-bold">{p.bay}</div>
                    <div className="mt-1 text-sm text-white/70">{p.plate}</div>
                    <div className="mt-2 text-xs text-white/55">
                      {p.building ? `${p.building} • ` : ""}
                      {p.residentLabel ?? "—"}
                    </div>
                    <div className="mt-1 text-xs text-white/45">
                      {new Date(p.from).toLocaleString()} → {new Date(p.to).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Guest stays</div>
            <div className="mt-4 grid gap-2">
              {stays.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                  None
                </div>
              ) : (
                stays.map((s) => (
                  <div key={s.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="font-bold">{s.guestName}</div>
                    <div className="mt-1 text-sm text-white/70">{s.unit}</div>
                    <div className="mt-2 text-xs text-white/55">{s.building ?? "—"}</div>
                    <div className="mt-1 text-xs text-white/45">
                      {new Date(s.from).toLocaleDateString()} → {new Date(s.to).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <div className="text-xs text-white/45">
            Running in <span className="font-semibold">{store.mode}</span> mode.
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

