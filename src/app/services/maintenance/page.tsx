"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getServicesStore } from "@/lib/services";
import { getEventsStore } from "@/lib/events";
import { getOrCreateResidentId } from "@/lib/residentId";
import type { MaintenanceTicket } from "@/lib/services/types";

export default function MaintenancePage() {
  const store = React.useMemo(() => getServicesStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [title, setTitle] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [residentLabel, setResidentLabel] = React.useState("");
  const [rows, setRows] = React.useState<MaintenanceTicket[]>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listMaintenanceTickets({ limit: 40, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!title.trim()) return;
    const rec = await store.createMaintenanceTicket({
      title: title.trim(),
      location: location.trim(),
      building: building.trim() || null,
      createdBy: getOrCreateResidentId(),
      residentLabel: residentLabel.trim() || null,
    });
    void events.logEvent({
      type: "maintenance_created",
      building: rec.building ?? null,
      residentLabel: rec.residentLabel ?? null,
      message: `Maintenance request: ${rec.title}${rec.location ? ` • ${rec.location}` : ""}`,
    });
    setTitle("");
    setLocation("");
    await refresh();
  }

  async function setStatus(ticketId: string, status: MaintenanceTicket["status"]) {
    await store.updateMaintenanceStatus({ id: ticketId, status });
    await refresh();
  }

  return (
    <AppShell title="Maintenance" subtitle="Phase 2 module (local demo storage for now).">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">New request</div>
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
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Issue title (e.g. leaking tap)"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Location (e.g. Unit 12B)"
            />
            <Button onClick={create} disabled={!title.trim()}>
              Create ticket
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
          <div className="mt-3 text-xs text-white/45">
            Next step: route tickets to maintenance staff + add photo uploads.
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Tickets</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No tickets yet.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-bold">{r.title}</div>
                      <div className="mt-1 text-sm text-white/70">{r.location || "—"}</div>
                      <div className="mt-1 text-xs text-white/55">
                        {r.building ? `${r.building} • ` : ""}
                        {r.residentLabel ?? "—"}
                      </div>
                      <div className="mt-1 text-xs text-white/45">{new Date(r.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={() => setStatus(r.id, "open")}>Open</Button>
                      <Button variant="secondary" onClick={() => setStatus(r.id, "in_progress")}>In progress</Button>
                      <Button variant="success" onClick={() => setStatus(r.id, "closed")}>Closed</Button>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-white/55">
                    Status: <span className="font-semibold">{r.status}</span>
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

