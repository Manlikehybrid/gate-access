"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/Card";
import { getFeatures } from "@/lib/features";
import { Newspaper, ParkingCircle, Users } from "lucide-react";

export default function CommunityPage() {
  const f = getFeatures();
  return (
    <AppShell title="Community" subtitle="Phase 3 foundations: announcements, parking, guest stays.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f.announcements ? (
          <Link href="/community/announcements">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <Newspaper className="size-5 text-indigo-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Announcements</div>
                  <div className="text-sm text-white/55">Estate news and updates</div>
                </div>
              </div>
            </Card>
          </Link>
        ) : null}

        {f.parking ? (
          <Link href="/community/parking">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ParkingCircle className="size-5 text-emerald-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Parking</div>
                  <div className="text-sm text-white/55">Reserve and validate bays</div>
                </div>
              </div>
            </Card>
          </Link>
        ) : null}

        {f.stays ? (
          <Link href="/community/stays">
            <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <Users className="size-5 text-violet-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Guest stays</div>
                  <div className="text-sm text-white/55">Short-term rental foundation</div>
                </div>
              </div>
            </Card>
          </Link>
        ) : null}
      </div>
    </AppShell>
  );
}

