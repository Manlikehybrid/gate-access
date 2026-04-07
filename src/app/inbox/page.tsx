"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/Card";
import { getEventsStore } from "@/lib/events";
import type { EventRecord } from "@/lib/events/types";
import { getOrCreateResidentId } from "@/lib/residentId";
import { Bell, RefreshCcw } from "lucide-react";

function typeLabel(t: string) {
  return t.replaceAll("_", " ").toUpperCase();
}

export default function InboxPage() {
  const events = React.useMemo(() => getEventsStore(), []);
  const [rows, setRows] = React.useState<EventRecord[]>([]);
  const [busy, setBusy] = React.useState(false);

  async function refresh() {
    setBusy(true);
    try {
      const createdBy = getOrCreateResidentId();
      const list = await events.listRecentByCreator({ createdBy, limit: 30 });
      setRows(list);
    } finally {
      setBusy(false);
    }
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppShell title="Inbox" subtitle="Your estate notifications and activity.">
      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
            <Bell className="size-4 text-indigo-200" />
            Notifications
          </div>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2 disabled:opacity-50"
            disabled={busy}
          >
            <RefreshCcw className="size-4" />
            Refresh
          </button>
        </div>

        <div className="mt-4 grid gap-2">
          {rows.length === 0 ? (
            <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
              No notifications yet.
            </div>
          ) : (
            rows.map((e) => (
              <div key={e.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white/85">{e.message ?? e.type}</div>
                    <div className="mt-1 text-xs text-white/55">
                      {e.code ? (
                        <>
                          <span className="font-extrabold tracking-[0.18em]">{e.code}</span>
                          {" • "}
                        </>
                      ) : null}
                      {new Date(e.createdAt).toLocaleString()}
                    </div>
                    {(e.visitorName || e.building || e.residentLabel) ? (
                      <div className="mt-1 text-xs text-white/50">
                        {e.visitorName ? <span className="font-semibold text-white/70">{e.visitorName}</span> : null}
                        {e.building ? <span>{e.visitorName ? " • " : ""}{e.building}</span> : null}
                        {e.residentLabel ? <span>{(e.visitorName || e.building) ? " • " : ""}{e.residentLabel}</span> : null}
                      </div>
                    ) : null}
                  </div>
                  <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                    {typeLabel(e.type)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 text-xs text-white/45">
          Running in <span className="font-semibold">{events.mode}</span> mode.
        </div>
      </Card>
    </AppShell>
  );
}

