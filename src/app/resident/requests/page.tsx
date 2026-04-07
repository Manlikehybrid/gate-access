"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getOrCreateResidentId, getResidentId } from "@/lib/residentId";
import { getLuxuryStore } from "@/lib/luxury";
import { getServicesStore } from "@/lib/services";
import type { ConciergeRequest } from "@/lib/luxury/types";
import type { MaintenanceTicket, DeliveryRecord, AmenityBooking } from "@/lib/services/types";
import { RefreshCcw } from "lucide-react";

export default function ResidentRequestsPage() {
  const [residentId, setResidentId] = React.useState<string | null>(null);
  const luxury = React.useMemo(() => getLuxuryStore(), []);
  const services = React.useMemo(() => getServicesStore(), []);

  const [busy, setBusy] = React.useState(false);
  const [concierge, setConcierge] = React.useState<ConciergeRequest[]>([]);
  const [maintenance, setMaintenance] = React.useState<MaintenanceTicket[]>([]);
  const [deliveries, setDeliveries] = React.useState<DeliveryRecord[]>([]);
  const [amenities, setAmenities] = React.useState<AmenityBooking[]>([]);

  async function refresh() {
    const rid = residentId ?? getResidentId() ?? getOrCreateResidentId();
    if (!residentId) setResidentId(rid);
    setBusy(true);
    try {
      const [c, m, d, a] = await Promise.all([
        luxury.listConciergeRequestsByCreator({ limit: 20, createdBy: rid }),
        services.listMaintenanceTicketsByCreator({ limit: 20, createdBy: rid }),
        services.listDeliveriesByCreator({ limit: 20, createdBy: rid }),
        services.listAmenityBookingsByCreator({ limit: 20, createdBy: rid }),
      ]);
      setConcierge(c);
      setMaintenance(m);
      setDeliveries(d);
      setAmenities(a);
    } finally {
      setBusy(false);
    }
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppShell title="My requests" subtitle="Track concierge and service requests across the estate.">
      <div className="grid gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white/80">Overview</div>
            <Button variant="secondary" onClick={refresh} disabled={busy}>
              <RefreshCcw className="size-4" />
              Refresh
            </Button>
          </div>
          <div className="mt-3 text-xs text-white/45">
            Resident id: <span className="font-semibold">{residentId ?? "—"}</span>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Concierge</div>
            <div className="mt-4 grid gap-2">
              {concierge.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">None</div>
              ) : (
                concierge.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white/85">{r.category.toUpperCase()}</div>
                        <div className="mt-2 text-sm text-white/75 whitespace-pre-wrap">{r.details}</div>
                        <div className="mt-2 text-xs text-white/55">
                          {r.assignee ? `Assignee: ${r.assignee} • ` : ""}
                          {new Date(r.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                        {r.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Maintenance</div>
            <div className="mt-4 grid gap-2">
              {maintenance.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">None</div>
              ) : (
                maintenance.map((t) => (
                  <div key={t.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white/85">{t.title}</div>
                        <div className="mt-1 text-sm text-white/70">{t.location || "—"}</div>
                        <div className="mt-2 text-xs text-white/55">{new Date(t.createdAt).toLocaleString()}</div>
                      </div>
                      <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                        {t.status.replaceAll("_", " ").toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Deliveries</div>
            <div className="mt-4 grid gap-2">
              {deliveries.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">None</div>
              ) : (
                deliveries.map((d) => (
                  <div key={d.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white/85">{d.recipient}</div>
                        <div className="mt-1 text-sm text-white/70">{d.courier || "Courier —"}</div>
                        <div className="mt-2 text-xs text-white/55">{new Date(d.createdAt).toLocaleString()}</div>
                      </div>
                      <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                        {d.status.replaceAll("_", " ").toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold text-white/80">Amenity bookings</div>
            <div className="mt-4 grid gap-2">
              {amenities.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">None</div>
              ) : (
                amenities.map((a) => (
                  <div key={a.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white/85">{a.amenity}</div>
                        <div className="mt-1 text-sm text-white/70">{a.when}</div>
                        <div className="mt-2 text-xs text-white/55">{new Date(a.createdAt).toLocaleString()}</div>
                      </div>
                      <span className="rounded-2xl bg-white/6 px-3 py-2 text-xs font-bold text-white/70 ring-1 ring-white/12">
                        BOOKED
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

