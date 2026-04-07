"use client";

import * as React from "react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export type GateQrPayloadV1 = {
  v: 1;
  code: string;
  visitorName: string | null;
  peopleCount: number | null;
  expiresAt: number;
};

export function parseGateQr(text: string): GateQrPayloadV1 | null {
  if (!text.startsWith("GA1:")) return null;
  const raw = text.slice(4);
  try {
    const parsed = JSON.parse(raw) as GateQrPayloadV1;
    if (!parsed || parsed.v !== 1) return null;
    if (typeof parsed.code !== "string") return null;
    if (typeof parsed.expiresAt !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function GateQrScanner({
  open,
  onClose,
  onDetected,
}: {
  open: boolean;
  onClose: () => void;
  onDetected: (payload: GateQrPayloadV1) => void;
}) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const readerRef = React.useRef<BrowserQRCodeReader | null>(null);
  const controlsRef = React.useRef<IScannerControls | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);

    const reader = new BrowserQRCodeReader();
    readerRef.current = reader;

    let cancelled = false;

    async function start() {
      try {
        const video = videoRef.current;
        if (!video) return;

        // Prefer rear camera on mobile
        controlsRef.current = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          video,
          (result) => {
            if (!result) return;
            const payload = parseGateQr(result.getText());
            if (!payload) return;
            if (cancelled) return;
            cancelled = true;
            onDetected(payload);
          },
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to start camera.");
      }
    }

    start();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      readerRef.current = null;
    };
  }, [open, onDetected]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-5 py-8 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="w-full max-w-xl animate-pop-in" onClick={(e) => e.stopPropagation()}>
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-white/80">Scan QR</div>
              <div className="mt-1 text-xs text-white/50">
                Point the camera at the resident’s QR code.
              </div>
            </div>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl bg-black/40 ring-1 ring-white/10">
            <video ref={videoRef} className="h-auto w-full" muted playsInline />
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl bg-red-500/10 p-4 text-sm text-white/75 ring-1 ring-red-400/20">
              {error}
              <div className="mt-2 text-xs text-white/55">
                Note: camera scanning requires HTTPS or localhost.
              </div>
            </div>
          ) : (
            <div className="mt-3 text-xs text-white/45">
              Scanning…
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

