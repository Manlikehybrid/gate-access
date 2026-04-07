"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Toggle } from "@/components/ui/Toggle";
import { loadSettings, saveSettings } from "@/lib/settings";
import { getAccessStore } from "@/lib/store";
import { getEventsStore } from "@/lib/events";
import type { AccessCodeRecord } from "@/lib/store/types";
import { deriveStatus } from "@/lib/status";
import { nowMs, startOfLocalDayMs, msToClock } from "@/lib/time";
import { Activity, Ban, RefreshCcw, ShieldX, TrendingUp } from "lucide-react";

function fmtTime(ms: number) {
  const d = new Date(ms);
  return d.toLocaleString();
}

function statusPill(status: ReturnType<typeof deriveStatus>) {
  if (status === "used") return "bg-emerald-500/12 ring-emerald-400/25 text-emerald-50";
  if (status === "unused") return "bg-white/6 ring-white/12 text-white/80";
  if (status === "expired") return "bg-amber-500/12 ring-amber-400/25 text-amber-50";
  if (status === "cancelled") return "bg-red-500/10 ring-red-400/20 text-red-50";
  return "bg-red-500/10 ring-red-400/20 text-red-50";
}

export default function AdminPage() {
  const store = React.useMemo(() => getAccessStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [soundEnabled, setSoundEnabled] = React.useState(false);

  const [building, setBuilding] = React.useState("");
  const [resident, setResident] = React.useState("");

  const [rows, setRows] = React.useState<AccessCodeRecord[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [feed, setFeed] = React.useState<Array<{ id: string; label: string; when: number; type: string }>>([]);

  const [generatedToday, setGeneratedToday] = React.useState<number | null>(null);
  const [generatedWeek, setGeneratedWeek] = React.useState<number | null>(null);

  React.useEffect(() => {
    const s = loadSettings();
    setSoundEnabled(s.soundEnabled);
  }, []);

  React.useEffect(() => {
    const s = loadSettings();
    saveSettings({ ...s, soundEnabled });
  }, [soundEnabled]);

  async function refresh() {
    setBusy(true);
    try {
      const b = building.trim() || null;
      const list = await store.listRecent({ limit: 10, building: b, createdBy: null });
      const filtered = resident.trim()
        ? list.filter((r) => (r.residentLabel ?? "").toLowerCase().includes(resident.trim().toLowerCase()))
        : list;
      setRows(filtered);

      const now = nowMs();
      const todayStart = startOfLocalDayMs(new Date(now));
      const weekStart = now - 7 * 24 * 60 * 60 * 1000;
      const [t, w] = await Promise.all([
        store.countGeneratedSince({ since: todayStart }),
        store.countGeneratedSince({ since: weekStart }),
      ]);
      setGeneratedToday(t);
      setGeneratedWeek(w);

      const ev = await events.listRecent({ limit: 12, building: b });
      setFeed(
        ev.map((e) => ({
          id: e.id,
          when: e.createdAt,
          type: e.type,
          label:
            e.message ??
            `${e.type}${e.code ? ` • ${e.code}` : ""}${e.visitorName ? ` • ${e.visitorName}` : ""}`,
        })),
      );
    } finally {
      setBusy(false);
    }
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onRevoke(code: string) {
    await store.revokeCode({ code });
    void events.logEvent({
      type: "code_revoked",
      building: building.trim() || null,
      code,
      message: "Access code revoked by admin.",
    });
    await refresh();
  }

  async function onCancel(code: string) {
    await store.cancelCode({ code });
    void events.logEvent({
      type: "code_cancelled",
      building: building.trim() || null,
      code,
      message: "Access code cancelled by admin.",
    });
    await refresh();
  }

  return (
    <AppShell
      title="Admin"
      subtitle="Monitor access codes, analytics, and manual controls."
      right={<Toggle label="Sound" checked={soundEnabled} onChange={setSoundEnabled} />}
    >
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white/80">Last 10 generated</div>
            <Button variant="secondary" onClick={refresh} disabled={busy}>
              <RefreshCcw className="size-4" />
              Refresh
            </Button>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
              <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                Building
              </div>
              <input
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="Filter (optional)"
              />
            </div>
            <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
              <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                Resident label
              </div>
              <input
                value={resident}
                onChange={(e) => setResident(e.target.value)}
                className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="Search (optional)"
              />
            </div>
          </div>

          <div className="mt-3 text-xs text-white/45">
            Tip: Press refresh after changing filters.
          </div>

          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No codes found for the selected filters.
              </div>
            ) : (
              rows.map((r) => {
                const st = deriveStatus(r, nowMs());
                const remaining = r.expiresAt - nowMs();
                return (
                  <div
                    key={r.code}
                    className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-[240px]">
                        <div className="font-extrabold tracking-[0.22em]">{r.code}</div>
                        <div className="mt-1 text-xs text-white/55">
                          {r.visitorName ? (
                            <span className="font-semibold text-white/70">{r.visitorName}</span>
                          ) : (
                            <span>—</span>
                          )}
                          {r.peopleCount ? (
                            <>
                              {" • "}
                              <span>{r.peopleCount} people</span>
                            </>
                          ) : null}
                          {r.building ? (
                            <>
                              {" • "}
                              <span>{r.building}</span>
                            </>
                          ) : null}
                          {r.residentLabel ? (
                            <>
                              {" • "}
                              <span>{r.residentLabel}</span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={[
                            "inline-flex items-center rounded-2xl px-3 py-2 text-xs font-bold ring-1",
                            statusPill(st),
                          ].join(" ")}
                        >
                          {st.toUpperCase()}
                        </span>
                        <div className="hidden sm:block text-xs text-white/50">
                          {st === "unused" ? `Valid ${msToClock(remaining)}` : fmtTime(r.createdAt)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      <div className="rounded-2xl bg-black/20 p-3 ring-1 ring-white/10">
                        <div className="text-[11px] uppercase tracking-widest text-white/45">
                          Created
                        </div>
                        <div className="mt-1 text-xs font-semibold text-white/75">
                          {fmtTime(r.createdAt)}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-black/20 p-3 ring-1 ring-white/10">
                        <div className="text-[11px] uppercase tracking-widest text-white/45">
                          Expires
                        </div>
                        <div className="mt-1 text-xs font-semibold text-white/75">
                          {fmtTime(r.expiresAt)}
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => onCancel(r.code)}
                          disabled={st === "used" || st === "expired"}
                        >
                          <Ban className="size-4" />
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => onRevoke(r.code)}
                          disabled={st === "used" || st === "expired"}
                        >
                          <ShieldX className="size-4" />
                          Revoke
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              <TrendingUp className="size-4 text-indigo-200" />
              Analytics
            </div>
            <div className="mt-4 grid gap-2">
              <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="text-xs uppercase tracking-widest text-white/50">Generated today</div>
                <div className="mt-1 text-4xl font-extrabold tabular-nums">
                  {generatedToday === null ? "—" : generatedToday}
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="text-xs uppercase tracking-widest text-white/50">Generated last 7 days</div>
                <div className="mt-1 text-4xl font-extrabold tabular-nums">
                  {generatedWeek === null ? "—" : generatedWeek}
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs text-white/45">
              Running in <span className="font-semibold">{store.mode}</span> mode.
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                <Activity className="size-4 text-indigo-200" />
                Estate feed
              </div>
              <button
                type="button"
                onClick={refresh}
                className="rounded-2xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2"
              >
                Refresh
              </button>
            </div>
            <div className="mt-3 grid gap-2">
              {feed.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                  No events yet.
                </div>
              ) : (
                feed.map((e) => (
                  <div key={e.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-white/80">{e.label}</div>
                        <div className="mt-1 text-xs text-white/50">{new Date(e.when).toLocaleString()}</div>
                      </div>
                      <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                        {e.type.replaceAll("_", " ").toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Phase 2/3 ready</div>
            <div className="mt-2 text-xs leading-relaxed text-white/55">
              This build already stores visitor metadata and supports revoke/cancel. Next we’ll add QR fallback,
              offline cache hooks, and the resident services modules (amenities, maintenance, deliveries) behind
              feature flags so the platform can grow without rewrites.
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

