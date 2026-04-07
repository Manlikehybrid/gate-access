"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getLuxuryStore } from "@/lib/luxury";
import { getEventsStore } from "@/lib/events";
import { getOrCreateResidentId } from "@/lib/residentId";

export default function ConciergePage() {
  const store = React.useMemo(() => getLuxuryStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [building, setBuilding] = React.useState("");
  const [residentLabel, setResidentLabel] = React.useState("");
  const [category, setCategory] = React.useState<"concierge" | "cleaning" | "food" | "transport">("concierge");
  const [details, setDetails] = React.useState("");
  const [rows, setRows] = React.useState<Array<{ id: string; building?: string | null; residentLabel?: string | null; category: string; details: string; status: string; createdAt: number }>>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listConciergeRequests({ limit: 30, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!details.trim()) return;
    const rec = await store.createConciergeRequest({
      building: building.trim() || null,
      createdBy: getOrCreateResidentId(),
      residentLabel: residentLabel.trim() || null,
      category,
      details: details.trim(),
    });
    void events.logEvent({
      type: "concierge_requested",
      building: rec.building ?? null,
      residentLabel: rec.residentLabel ?? null,
      message: `Concierge request: ${rec.category}`,
    });
    setDetails("");
    await refresh();
  }

  return (
    <AppShell title="Concierge" subtitle="Phase 3 luxury foundation (requests & fulfillment).">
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
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
            >
              <option value="concierge">Concierge</option>
              <option value="cleaning">Cleaning</option>
              <option value="food">Food</option>
              <option value="transport">Transport</option>
            </select>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="min-h-[120px] rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Describe what you need…"
            />
            <Button onClick={create} disabled={!details.trim()}>
              Submit request
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Requests</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No requests yet.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-white/85">{r.category.toUpperCase()}</div>
                      <div className="mt-2 text-sm text-white/75 whitespace-pre-wrap">{r.details}</div>
                      <div className="mt-2 text-xs text-white/55">
                        {r.building ? `${r.building} • ` : ""}
                        {r.residentLabel ?? "—"} • {new Date(r.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                      {String(r.status).toUpperCase()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 text-xs text-white/45">
            Running in <span className="font-semibold">{store.mode}</span> mode.
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

