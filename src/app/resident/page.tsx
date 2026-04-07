"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pills } from "@/components/ui/Pills";
import { Toggle } from "@/components/ui/Toggle";
import { generateAccessCode } from "@/lib/code";
import { loadSettings, saveSettings } from "@/lib/settings";
import { playBeep } from "@/lib/sound";
import { getAccessStore } from "@/lib/store";
import { msToClock, nowMs } from "@/lib/time";
import { getOrCreateResidentId } from "@/lib/residentId";
import { getEventsStore } from "@/lib/events";
import type { EventRecord } from "@/lib/events/types";
import { Ban, Check, Copy, Timer, Users } from "lucide-react";
import QRCode from "qrcode";

type Unit = "seconds" | "minutes" | "hours" | "days" | "years";
type FormatChoice = "auto" | "numeric" | "alphanumeric";

const UNIT_MS: Record<Unit, number> = {
  seconds: 1000,
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
  years: 31_536_000_000,
};

export default function ResidentPage() {
  const store = React.useMemo(() => getAccessStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [amount, setAmount] = React.useState(30);
  const [unit, setUnit] = React.useState<Unit>("minutes");
  const [format, setFormat] = React.useState<FormatChoice>("auto");
  const [building, setBuilding] = React.useState("");
  const [residentLabel, setResidentLabel] = React.useState("");
  const [visitorName, setVisitorName] = React.useState("");
  const [peopleCount, setPeopleCount] = React.useState(1);

  const [record, setRecord] = React.useState<{ code: string; expiresAt: number } | null>(null);
  const [active, setActive] = React.useState<Array<{ code: string; expiresAt: number; visitorName?: string | null; peopleCount?: number | null }>>([]);
  const [activity, setActivity] = React.useState<EventRecord[]>([]);
  const [copied, setCopied] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [pulse, setPulse] = React.useState(0);
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);

  const [soundEnabled, setSoundEnabled] = React.useState(false);
  const residentIdRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const s = loadSettings();
    setSoundEnabled(s.soundEnabled);
    residentIdRef.current = getOrCreateResidentId();
  }, []);

  React.useEffect(() => {
    const s = loadSettings();
    saveSettings({ ...s, soundEnabled });
  }, [soundEnabled]);

  const remainingMs = React.useMemo(() => {
    if (!record) return 0;
    return record.expiresAt - nowMs();
  }, [record, pulse]);

  React.useEffect(() => {
    if (!record) return;
    const id = window.setInterval(() => setPulse((x) => x + 1), 250);
    return () => window.clearInterval(id);
  }, [record]);

  async function refreshActive() {
    const createdBy = residentIdRef.current;
    if (!createdBy) return;
    const list = await store.listActiveByCreator({ createdBy });
    setActive(list.map((r) => ({ code: r.code, expiresAt: r.expiresAt, visitorName: r.visitorName, peopleCount: r.peopleCount })));
  }

  async function refreshActivity() {
    const createdBy = residentIdRef.current;
    if (!createdBy) return;
    const list = await events.listRecentByCreator({ createdBy, limit: 10 });
    setActivity(list);
  }

  React.useEffect(() => {
    refreshActive();
    refreshActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onGenerate() {
    setBusy(true);
    setCopied(false);
    setQrDataUrl(null);
    try {
      const createdBy = residentIdRef.current ?? getOrCreateResidentId();
      residentIdRef.current = createdBy;

      const clampedAmount = Math.max(1, Math.min(999999, Math.floor(amount || 0)));
      const durationMs = clampedAmount * UNIT_MS[unit];

      const vn = visitorName.trim();
      if (!vn) throw new Error("Visitor name is required");

      const gen = generateAccessCode(format);
      const expiresAt = nowMs() + durationMs;
      await store.createCode({
        code: gen.code,
        expiresAt,
        createdBy,
        building: building.trim() ? building.trim() : null,
        residentLabel: residentLabel.trim() ? residentLabel.trim() : null,
        visitorName: vn,
        peopleCount: Math.max(1, Math.min(3, Math.floor(peopleCount || 1))),
      });
      setRecord({ code: gen.code, expiresAt });
      setPulse((x) => x + 1);
      if (soundEnabled) playBeep("success");
      await refreshActive();
    } finally {
      setBusy(false);
    }
  }

  async function onCopy() {
    if (!record) return;
    await navigator.clipboard.writeText(record.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  async function onShowQr() {
    if (!record) return;
    const payload = {
      v: 1,
      code: record.code,
      visitorName: visitorName.trim() || null,
      peopleCount: Math.max(1, Math.min(3, Math.floor(peopleCount || 1))),
      expiresAt: record.expiresAt,
    };
    const text = `GA1:${JSON.stringify(payload)}`;
    const url = await QRCode.toDataURL(text, {
      errorCorrectionLevel: "M",
      margin: 1,
      scale: 6,
      color: { dark: "#E9E9FF", light: "#00000000" },
    });
    setQrDataUrl(url);
  }

  async function onCancel(code: string) {
    await store.cancelCode({ code });
    void events.logEvent({
      type: "code_cancelled",
      createdBy: residentIdRef.current ?? null,
      building: building.trim() || null,
      residentLabel: residentLabel.trim() || null,
      code,
      visitorName: visitorName.trim() || null,
      peopleCount: Math.max(1, Math.min(3, Math.floor(peopleCount || 1))),
      message: "Access code cancelled by resident.",
    });
    if (record?.code === code) setRecord(null);
    await refreshActive();
    await refreshActivity();
  }

  const expired = record ? remainingMs <= 0 : false;

  return (
    <AppShell
      title="Resident"
      subtitle="Generate one-time access codes with flexible expiry."
      right={<Toggle label="Sound" checked={soundEnabled} onChange={setSoundEnabled} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Code settings</div>

          <div className="mt-4 grid gap-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  Duration
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={String(amount)}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    inputMode="numeric"
                    className="w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-bold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                    placeholder="30"
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as Unit)}
                    className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                  >
                    <option value="seconds">seconds</option>
                    <option value="minutes">minutes</option>
                    <option value="hours">hours</option>
                    <option value="days">days</option>
                    <option value="years">years</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  Format
                </div>
                <div className="mt-2">
                  <Pills
                    value={format}
                    onChange={setFormat}
                    options={[
                      { id: "auto", label: "Auto" },
                      { id: "numeric", label: "Numbers" },
                      { id: "alphanumeric", label: "A-Z + 2-9" },
                    ]}
                    className="grid-cols-3"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  Building (optional)
                </div>
                <input
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                  placeholder="e.g. Block A"
                />
              </div>
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  Resident (optional)
                </div>
                <input
                  value={residentLabel}
                  onChange={(e) => setResidentLabel(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                  placeholder="e.g. Unit 12B"
                />
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-[1.4fr_0.6fr]">
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  Visitor name
                </div>
                <input
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                  placeholder="e.g. Sarah Ndlovu"
                />
                <div className="mt-1 text-[11px] text-white/45">Required (ties code to visitor)</div>
              </div>
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  People
                </div>
                <input
                  value={String(peopleCount)}
                  onChange={(e) => setPeopleCount(Number(e.target.value))}
                  inputMode="numeric"
                  className="mt-2 w-full rounded-2xl bg-black/25 px-3 py-3 text-sm font-bold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
                  placeholder="1"
                />
                <div className="mt-1 text-[11px] text-white/45">Max 3</div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <Button
              size="lg"
              onClick={onGenerate}
              disabled={busy || !visitorName.trim()}
              className="w-full"
            >
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex size-2 rounded-full bg-white/90 shadow-[0_0_18px_rgba(255,255,255,0.35)]" />
                Generate Access Code
              </span>
            </Button>
            <div className="mt-3 text-xs text-white/50">
              Codes are one-time use and become invalid after expiry.
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-white/80">Generated code</div>
              <div className="mt-1 text-xs text-white/50">
                Share this code with the visitor.
              </div>
            </div>
            {record ? (
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
                <Timer className="size-4 text-white/70" />
                <span className="text-sm font-bold tabular-nums">
                  {expired ? "00:00" : msToClock(remainingMs)}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-5 grid gap-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600/20 to-fuchsia-600/20 p-[1px]">
              <div className="rounded-2xl bg-black/35 px-4 py-5 ring-1 ring-white/10">
                <div className="text-xs font-semibold uppercase tracking-widest text-white/55">
                  Access Code
                </div>
                <div
                  className={[
                    "mt-2 text-center text-4xl font-extrabold tracking-[0.30em] sm:text-5xl",
                    record ? "animate-pop-in" : "",
                  ].join(" ")}
                >
                  {record ? record.code : "— — — — — —"}
                </div>
                {record ? (
                  <div className="mt-3 text-center text-xs text-white/50">
                    Expires in <span className="font-semibold">{expired ? "0:00" : msToClock(remainingMs)}</span>
                  </div>
                ) : (
                  <div className="mt-3 text-center text-xs text-white/45">
                    Tap “Generate Access Code” to create a code.
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={!record}
                onClick={onCopy}
              >
                {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
                {copied ? "Copied" : "Copy Code"}
              </Button>
              <Button
                variant={record && expired ? "danger" : "success"}
                size="lg"
                className="w-full"
                disabled={!record}
                onClick={onGenerate}
              >
                Generate New
              </Button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={!record}
                onClick={onShowQr}
              >
                Show QR (fallback)
              </Button>
              <Button
                variant="danger"
                size="lg"
                className="w-full"
                disabled={!record}
                onClick={() => (record ? onCancel(record.code) : null)}
              >
                Cancel this code
              </Button>
            </div>

            {qrDataUrl ? (
              <div className="grid place-items-center rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="QR code for gate scanning"
                  className="h-auto w-full max-w-[260px] rounded-2xl bg-black/25 p-3 ring-1 ring-white/10"
                />
                <div className="mt-2 text-center text-xs text-white/50">
                  QR encodes code + visitor name + expiry. (Phase 2 scanning UI comes next.)
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              <Users className="size-4 text-indigo-200" />
              Your active codes
            </div>
            <button
              type="button"
              onClick={refreshActive}
              className="rounded-2xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2"
            >
              Refresh
            </button>
          </div>
          <div className="mt-3 grid gap-2">
            {active.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No active codes yet.
              </div>
            ) : (
              active.slice(0, 10).map((a) => {
                const rem = a.expiresAt - nowMs();
                return (
                  <div key={a.code} className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div>
                      <div className="font-extrabold tracking-[0.22em]">{a.code}</div>
                      <div className="mt-1 text-xs text-white/55">
                        Expires in {msToClock(rem)}
                        {a.visitorName ? (
                          <>
                            {" • "}
                            <span className="font-semibold text-white/70">{a.visitorName}</span>
                          </>
                        ) : null}
                        {a.peopleCount ? (
                          <>
                            {" • "}
                            <span className="text-white/60">{a.peopleCount} people</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={() => navigator.clipboard.writeText(a.code)}>
                        <Copy className="size-4" />
                        Copy
                      </Button>
                      <Button variant="danger" onClick={() => onCancel(a.code)}>
                        <Ban className="size-4" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white/80">Recent activity</div>
            <button
              type="button"
              onClick={refreshActivity}
              className="rounded-2xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2"
            >
              Refresh
            </button>
          </div>
          <div className="mt-3 grid gap-2">
            {activity.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No activity yet.
              </div>
            ) : (
              activity.map((e) => (
                <div key={e.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white/80">{e.message ?? e.type}</div>
                      <div className="mt-1 text-xs text-white/55">
                        {e.code ? (
                          <>
                            <span className="font-extrabold tracking-[0.18em]">{e.code}</span>
                            {" • "}
                          </>
                        ) : null}
                        {new Date(e.createdAt).toLocaleString()}
                      </div>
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
      </div>

      <div className="mt-6 text-xs text-white/45">
        Running in <span className="font-semibold">{store.mode}</span> mode.
      </div>
    </AppShell>
  );
}

