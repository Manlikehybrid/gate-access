"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/Card";
import { getFeatures } from "@/lib/features";
import { ConciergeBell } from "lucide-react";

export default function LuxuryPage() {
  const f = getFeatures();
  return (
    <AppShell title="Luxury" subtitle="Phase 3 modules (concierge-style resident experience).">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f.concierge ? (
          <Link href="/luxury/concierge">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ConciergeBell className="size-5 text-violet-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Concierge</div>
                  <div className="text-sm text-white/55">Requests for cleaning, food, rides</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-white/45">
                Foundation for premium services and marketplace integrations.
              </div>
            </Card>
          </Link>
        ) : null}
      </div>
    </AppShell>
  );
}

