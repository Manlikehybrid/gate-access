"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { Toggle } from "@/components/ui/Toggle";
import { GateQrScanner } from "@/components/qr/GateQrScanner";
import { loadSettings, saveSettings } from "@/lib/settings";
import { playBeep } from "@/lib/sound";
import { getAccessStore } from "@/lib/store";
import { getEventsStore } from "@/lib/events";
import type { VerifyResult } from "@/lib/store/types";
import { CheckCircle2, Lock, QrCode, ShieldAlert, ShieldCheck, Timer } from "lucide-react";
import { cn } from "@/lib/cn";
import { msToClock, nowMs } from "@/lib/time";

function normalizeInput(s: string) {
  return s.toUpperCase().replace(/\s+/g, "");
}

function reasonText(reason: NonNullable<Exclude<VerifyResult, { ok: true }>["reason"]>) {
  if (reason === "invalid") return { title: "Access Denied", sub: "Invalid code. Check and try again." };
  if (reason === "expired") return { title: "Access Denied", sub: "Code expired. Ask for a new code." };
  if (reason === "cancelled") return { title: "Access Denied", sub: "Code was cancelled. Ask for a new code." };
  return { title: "Access Denied", sub: "Code already used. Ask for a new code." };
}

export default function GatePage() {
  const store = React.useMemo(() => getAccessStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const [code, setCode] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [shake, setShake] = React.useState(false);
  const [flash, setFlash] = React.useState<null | "ok" | "bad">(null);

  const [result, setResult] = React.useState<VerifyResult | null>(null);
  const [usedToday, setUsedToday] = React.useState<number | null>(null);
  const [scannerOpen, setScannerOpen] = React.useState(false);

  const [soundEnabled, setSoundEnabled] = React.useState(false);

  const [failCount, setFailCount] = React.useState(0);
  const [lockedUntil, setLockedUntil] = React.useState(0);
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const s = loadSettings();
    setSoundEnabled(s.soundEnabled);
  }, []);

  React.useEffect(() => {
    const s = loadSettings();
    saveSettings({ ...s, soundEnabled });
  }, [soundEnabled]);

  async function refreshAnalytics() {
    try {
      const n = await store.countUsedToday();
      setUsedToday(n);
    } catch {
      setUsedToday(null);
    }
  }

  React.useEffect(() => {
    refreshAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const id = window.setInterval(() => setTick((x) => x + 1), 250);
    return () => window.clearInterval(id);
  }, []);

  async function onVerify() {
    const now = nowMs();
    if (now < lockedUntil) return;

    const trimmed = normalizeInput(code);
    if (!trimmed) {
      setShake(true);
      window.setTimeout(() => setShake(false), 450);
      inputRef.current?.focus();
      return;
    }

    setBusy(true);
    try {
      const res = await store.verifyCode({ code: trimmed });
      setResult(res);
      if (res.ok) {
        if (soundEnabled) playBeep("success");
        setCode("");
        setFailCount(0);
        setFlash("ok");
        window.setTimeout(() => setFlash(null), 550);
        // Notification foundation (Phase 2/3): resident can see code usage events
        void events.logEvent({
          type: "code_used",
          createdBy: res.record.createdBy ?? null,
          building: res.record.building ?? null,
          residentLabel: res.record.residentLabel ?? null,
          code: res.record.code,
          visitorName: res.record.visitorName ?? null,
          peopleCount: res.record.peopleCount ?? null,
          message: "Your access code was used at the gate.",
        });
        await refreshAnalytics();
      } else {
        if (soundEnabled) playBeep("error");
        setFlash("bad");
        window.setTimeout(() => setFlash(null), 650);
        setShake(true);
        window.setTimeout(() => setShake(false), 450);

        const nextFails = failCount + 1;
        setFailCount(nextFails);
        if (nextFails >= 3) {
          const until = nowMs() + 10_000;
          setLockedUntil(until);
          setFailCount(0);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function verifyCodeDirect(scannedCode: string) {
    setScannerOpen(false);
    setCode(scannedCode);
    // Let state apply, then verify
    window.setTimeout(() => onVerify(), 50);
  }

  function closeResult() {
    setResult(null);
    window.setTimeout(() => inputRef.current?.focus(), 50);
  }

  const showOverlay = Boolean(result);
  const ok = result?.ok === true;
  const deny = result?.ok === false;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _tick = tick;
  const locked = nowMs() < lockedUntil;
  const lockRemaining = locked ? lockedUntil - nowMs() : 0;
  const validityRemaining = ok ? result!.record.expiresAt - nowMs() : 0;

  return (
    <div
      className={cn(
        "min-h-[100svh]",
        flash === "ok"
          ? "bg-emerald-500/10"
          : flash === "bad"
            ? "bg-red-500/10"
            : "",
      )}
    >
    <AppShell
      title="Gate"
      subtitle="Enter a code and verify instantly."
      right={<Toggle label="Sound" checked={soundEnabled} onChange={setSoundEnabled} />}
    >
      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
            <ShieldCheck className="size-4 text-emerald-200" />
            Verification
          </div>

          <div className="mt-4">
            <input
              ref={inputRef}
              value={code}
              onChange={(e) => setCode(normalizeInput(e.target.value))}
              inputMode="text"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              placeholder="ENTER CODE"
              className={cn(
                "w-full rounded-2xl bg-black/30 px-4 py-7 text-center text-3xl font-extrabold tracking-[0.35em] text-white sm:text-4xl",
                "ring-1 ring-white/12 outline-none transition",
                "focus:ring-2 focus:ring-indigo-400/50",
                shake ? "animate-shake-x ring-red-400/30 focus:ring-red-400/40" : "",
                locked ? "opacity-60 pointer-events-none" : "",
              )}
              onKeyDown={(e) => {
                if (e.key === "Enter") onVerify();
              }}
            />
            <div className="mt-2 text-xs text-white/45">
              Tip: Remove spaces; the system ignores them automatically.
            </div>
          </div>

          <div className="mt-4">
            {locked ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-red-500/10 p-4 ring-1 ring-red-400/20">
                <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                  <Lock className="size-4 text-red-200" />
                  Locked for {msToClock(lockRemaining)}
                </div>
                <div className="text-xs text-white/55">Too many failed attempts</div>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <Button size="lg" className="w-full" onClick={onVerify} disabled={busy}>
                  {busy ? <Spinner /> : null}
                  Verify Code
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  className="w-full"
                  onClick={() => setScannerOpen(true)}
                  disabled={busy}
                >
                  <QrCode className="size-5" />
                  Scan QR
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white/80">Today</div>
            <button
              type="button"
              onClick={refreshAnalytics}
              className="rounded-2xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2"
            >
              Refresh
            </button>
          </div>
          <div className="mt-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <div className="text-xs uppercase tracking-widest text-white/50">Codes used</div>
            <div className="mt-1 text-4xl font-extrabold tabular-nums">
              {usedToday === null ? "—" : usedToday}
            </div>
          </div>

          <div className="mt-4 text-xs text-white/45">
            Running in <span className="font-semibold">{store.mode}</span> mode.
          </div>
        </Card>
      </div>

      {showOverlay ? (
        <div
          className={cn(
            "fixed inset-0 z-50 grid place-items-center px-5 py-8",
            "bg-black/55 backdrop-blur-md",
          )}
          onClick={closeResult}
          role="dialog"
          aria-modal="true"
        >
          <div
            className={cn(
              "w-full max-w-xl rounded-3xl p-[1px] animate-pop-in",
              ok
                ? "bg-gradient-to-r from-emerald-400/30 to-emerald-400/10"
                : "bg-gradient-to-r from-red-400/30 to-red-400/10",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={cn(
                "glass ring-glow rounded-3xl p-6 sm:p-8",
                ok
                  ? "shadow-[0_0_60px_rgba(34,197,94,0.18)]"
                  : "shadow-[0_0_60px_rgba(239,68,68,0.16)]",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {ok ? (
                    <CheckCircle2 className="size-10 text-emerald-300" />
                  ) : (
                    <ShieldAlert className="size-10 text-red-300" />
                  )}
                  <div>
                    <div className={cn("text-2xl font-extrabold", ok ? "text-emerald-50" : "text-red-50")}>
                      {ok ? "Access Granted" : "Access Denied"}
                    </div>
                    <div className="mt-1 text-sm text-white/60">
                      {ok
                        ? "Code valid and unused"
                        : reasonText((result as Exclude<VerifyResult, { ok: true }>).reason).sub}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeResult}
                  className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/8 hover:ring-white/16 focus:outline-none focus-visible:ring-2"
                >
                  Close
                </button>
              </div>

              {ok ? (
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-2xl bg-emerald-500/10 p-4 ring-1 ring-emerald-400/20">
                    <div className="text-xs font-semibold uppercase tracking-widest text-emerald-100/70">
                      Visitor
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white/80">
                      {result.record.visitorName ?? "—"}
                    </div>
                    <div className="mt-1 text-xs text-white/55">
                      {result.record.peopleCount ? `${result.record.peopleCount} people` : "1 person"}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-emerald-500/10 p-4 ring-1 ring-emerald-400/20">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold uppercase tracking-widest text-emerald-100/70">
                        Valid for
                      </div>
                      <Timer className="size-4 text-emerald-200" />
                    </div>
                    <div className="mt-2 text-3xl font-extrabold tabular-nums text-white/90">
                      {msToClock(validityRemaining)}
                    </div>
                  </div>
                </div>
              ) : null}

              {deny ? (
                <div className="mt-5 rounded-2xl bg-red-500/10 p-4 ring-1 ring-red-400/20">
                  <div className="text-xs font-semibold uppercase tracking-widest text-red-100/70">
                    Reason
                  </div>
                  <div className="mt-1 text-sm text-white/70">
                    {(result as Exclude<VerifyResult, { ok: true }>).reason.toUpperCase()}
                  </div>
                </div>
              ) : null}

              <div className="mt-6">
                <Button size="lg" className="w-full" onClick={closeResult} variant={ok ? "success" : "danger"}>
                  {ok ? "Done" : "Try Another Code"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <GateQrScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(payload) => verifyCodeDirect(payload.code)}
      />
    </AppShell>
    </div>
  );
}

