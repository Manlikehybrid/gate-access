"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getLuxuryStore } from "@/lib/luxury";
import { getEventsStore } from "@/lib/events";
import type { ConciergeRequest } from "@/lib/luxury/types";
import { Activity, RefreshCcw } from "lucide-react";

function pill(status: ConciergeRequest["status"]) {
  if (status === "done") return "bg-emerald-500/12 ring-emerald-400/25 text-emerald-50";
  if (status === "in_progress") return "bg-amber-500/12 ring-amber-400/25 text-amber-50";
  return "bg-white/6 ring-white/12 text-white/80";
}

export default function AdminConciergePage() {
  const store = React.useMemo(() => getLuxuryStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [building, setBuilding] = React.useState("");
  const [rows, setRows] = React.useState<ConciergeRequest[]>([]);
  const [busy, setBusy] = React.useState(false);

  async function refresh() {
    setBusy(true);
    try {
      const b = building.trim() || null;
      const list = await store.listConciergeRequests({ limit: 50, building: b });
      setRows(list);
    } finally {
      setBusy(false);
    }
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function setStatus(id: string, status: ConciergeRequest["status"]) {
    await store.updateConciergeStatus({ id, status });
    const rec = rows.find((r) => r.id === id);
    void events.logEvent({
      type: "concierge_status_updated",
      building: rec?.building ?? null,
      residentLabel: rec?.residentLabel ?? null,
      message: `Concierge status: ${status}`,
    });
    await refresh();
  }

  async function assign(id: string, assignee: string | null) {
    await store.assignConcierge({ id, assignee });
    const rec = rows.find((r) => r.id === id);
    void events.logEvent({
      type: "concierge_status_updated",
      building: rec?.building ?? null,
      residentLabel: rec?.residentLabel ?? null,
      message: `Concierge assigned: ${assignee || "unassigned"}`,
    });
    await refresh();
  }

  return (
    <AppShell title="Concierge Ops" subtitle="Admin triage and fulfillment workflow.">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              <Activity className="size-4 text-violet-200" />
              Queue
            </div>
            <Button variant="secondary" onClick={refresh} disabled={busy}>
              <RefreshCcw className="size-4" />
              Refresh
            </Button>
          </div>

          <div className="mt-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
              Building filter
            </div>
            <input
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Optional"
            />
            <div className="mt-2 text-xs text-white/45">Press refresh after changing.</div>
          </div>

          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No requests found.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-white/85">{r.category.toUpperCase()}</div>
                      <div className="mt-2 text-sm text-white/75 whitespace-pre-wrap">{r.details}</div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/55">
                        <span className="rounded-2xl bg-black/20 px-3 py-2 ring-1 ring-white/10">
                          Assignee: <span className="font-semibold text-white/75">{r.assignee ?? "—"}</span>
                        </span>
                        <Button variant="secondary" onClick={() => assign(r.id, "Estate Staff")}>
                          Assign staff
                        </Button>
                        <Button variant="secondary" onClick={() => assign(r.id, null)}>
                          Unassign
                        </Button>
                      </div>
                      <div className="mt-2 text-xs text-white/55">
                        {r.building ? `${r.building} • ` : ""}
                        {r.residentLabel ?? "—"} • {new Date(r.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <span className={["rounded-2xl px-3 py-2 text-xs font-bold ring-1", pill(r.status)].join(" ")}>
                      {r.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <Button variant="secondary" onClick={() => setStatus(r.id, "new")}>
                      New
                    </Button>
                    <Button variant="secondary" onClick={() => setStatus(r.id, "in_progress")}>
                      In progress
                    </Button>
                    <Button variant="success" onClick={() => setStatus(r.id, "done")}>
                      Done
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Operational notes</div>
          <div className="mt-2 text-xs leading-relaxed text-white/55">
            This page is a clean “ops” surface that can expand into staff assignment, SLA timers,
            vendor integrations, and payments—without touching the gate access core.
          </div>
          <div className="mt-4 text-xs text-white/45">
            Running in <span className="font-semibold">{store.mode}</span> mode.
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

