"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getServicesStore } from "@/lib/services";
import { getEventsStore } from "@/lib/events";
import { getOrCreateResidentId } from "@/lib/residentId";
import type { DeliveryRecord } from "@/lib/services/types";

export default function DeliveriesPage() {
  const store = React.useMemo(() => getServicesStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [courier, setCourier] = React.useState("");
  const [recipient, setRecipient] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [rows, setRows] = React.useState<DeliveryRecord[]>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listDeliveries({ limit: 40, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!recipient.trim()) return;
    const rec = await store.createDelivery({
      courier: courier.trim(),
      recipient: recipient.trim(),
      building: building.trim() || null,
      createdBy: getOrCreateResidentId(),
    });
    void events.logEvent({
      type: "delivery_logged",
      building: rec.building ?? null,
      message: `Delivery logged for ${rec.recipient}${rec.courier ? ` • ${rec.courier}` : ""}`,
    });
    setCourier("");
    setRecipient("");
    await refresh();
  }

  async function markPickedUp(deliveryId: string) {
    await store.markDeliveryPickedUp({ id: deliveryId });
    await refresh();
  }

  return (
    <AppShell title="Deliveries" subtitle="Phase 2 module (local demo storage for now).">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Log delivery</div>
          <div className="mt-4 grid gap-2">
            <input
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Building (optional)"
            />
            <input
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Courier (optional)"
            />
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Recipient (e.g. Unit 12B / Sarah)"
            />
            <Button onClick={create} disabled={!recipient.trim()}>
              Add delivery
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
          <div className="mt-3 text-xs text-white/45">
            Future: OTP/QR pickup + resident push notifications.
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Deliveries</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No deliveries logged.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-bold">{r.recipient}</div>
                      <div className="mt-1 text-sm text-white/70">{r.courier || "Courier —"}</div>
                      <div className="mt-1 text-xs text-white/55">{r.building ?? "—"}</div>
                      <div className="mt-1 text-xs text-white/45">{new Date(r.createdAt).toLocaleString()}</div>
                    </div>
                    {r.status === "arrived" ? (
                      <Button variant="success" onClick={() => markPickedUp(r.id)}>
                        Mark picked up
                      </Button>
                    ) : (
                      <span className="inline-flex items-center rounded-2xl bg-emerald-500/12 px-3 py-2 text-xs font-bold text-emerald-50 ring-1 ring-emerald-400/25">
                        PICKED UP
                      </span>
                    )}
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

