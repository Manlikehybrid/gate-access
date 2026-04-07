"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/Card";
import { Activity, ShieldCog, ShieldCheck, ConciergeBell, Newspaper, Users } from "lucide-react";

export default function AdminConsolePage() {
  return (
    <AppShell title="Admin Console" subtitle="Estate operations suite.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin">
          <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <ShieldCheck className="size-5 text-emerald-200" />
              </span>
              <div>
                <div className="text-lg font-bold">Access</div>
                <div className="text-sm text-white/55">Codes, revoke/cancel, analytics</div>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/admin/concierge">
          <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <ConciergeBell className="size-5 text-violet-200" />
              </span>
              <div>
                <div className="text-lg font-bold">Concierge Ops</div>
                <div className="text-sm text-white/55">Triage and fulfill requests</div>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/community/announcements">
          <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <Newspaper className="size-5 text-indigo-200" />
              </span>
              <div>
                <div className="text-lg font-bold">Announcements</div>
                <div className="text-sm text-white/55">Post estate updates</div>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/admin/community">
          <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <Users className="size-5 text-indigo-200" />
              </span>
              <div>
                <div className="text-lg font-bold">Community Ops</div>
                <div className="text-sm text-white/55">Announcements, parking, stays</div>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/admin">
          <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <Activity className="size-5 text-indigo-200" />
              </span>
              <div>
                <div className="text-lg font-bold">Estate feed</div>
                <div className="text-sm text-white/55">All activity events</div>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/services">
          <Card className="h-full p-5 transition hover:translate-y-[-2px] hover:bg-white/[0.075]">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <ShieldCog className="size-5 text-sky-200" />
              </span>
              <div>
                <div className="text-lg font-bold">Services</div>
                <div className="text-sm text-white/55">Amenities, maintenance, deliveries</div>
              </div>
            </div>
          </Card>
        </Link>
      </div>
    </AppShell>
  );
}

