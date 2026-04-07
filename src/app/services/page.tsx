"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/Card";
import { getFeatures } from "@/lib/features";
import { ClipboardList, Package, Sparkles } from "lucide-react";

export default function ServicesPage() {
  const f = getFeatures();
  return (
    <AppShell
      title="Services"
      subtitle="Phase 2/3 modules (amenities, maintenance, deliveries) — ready to scale."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f.amenities ? (
          <Link href="/services/amenities" className="group">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <Sparkles className="size-5 text-violet-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Amenities</div>
                  <div className="text-sm text-white/55">Book gym, pool, clubhouse</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-white/45">
                Built as a module so it can grow into luxury concierge flows.
              </div>
            </Card>
          </Link>
        ) : null}

        {f.maintenance ? (
          <Link href="/services/maintenance" className="group">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ClipboardList className="size-5 text-emerald-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Maintenance</div>
                  <div className="text-sm text-white/55">Log issues and track status</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-white/45">
                Designed for admin triage, SLAs, and contractor workflows later.
              </div>
            </Card>
          </Link>
        ) : null}

        {f.deliveries ? (
          <Link href="/services/deliveries" className="group">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <Package className="size-5 text-sky-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Deliveries</div>
                  <div className="text-sm text-white/55">Courier & parcel management</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-white/45">
                Future: OTP/QR pickup, resident notifications, and audit logs.
              </div>
            </Card>
          </Link>
        ) : null}
      </div>
    </AppShell>
  );
}

