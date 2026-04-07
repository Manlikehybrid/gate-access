import Link from "next/link";
import { ArrowRight, Bell, ConciergeBell, KeyRound, ShieldCheck, ShieldCog, Newspaper, SlidersHorizontal, ClipboardList } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center px-5 py-10">
      <main className="w-full max-w-4xl">
        <div className="flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 text-sm text-[color:var(--muted)]">
            <span className="inline-flex size-2 rounded-full bg-[color:var(--primary-a)] shadow-[0_0_18px_rgba(79,70,229,0.65)]" />
            Code-only access system
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Gate Access
            <span className="block text-base font-semibold tracking-normal text-[color:var(--muted)] sm:text-lg">
              Generate one-time codes. Verify instantly at the gate.
            </span>
          </h1>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/resident"
            className="glass ring-glow group rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <KeyRound className="size-5 text-violet-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Resident</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Generate a one-time access code
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </div>
          </Link>

          <Link
            href="/gate"
            className="glass ring-glow group rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ShieldCheck className="size-5 text-emerald-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Gate</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Verify a code and grant access
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </div>
          </Link>
        </div>

        <div className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/admin"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ShieldCog className="size-5 text-indigo-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Admin</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Dashboard, analytics, revoke/cancel
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/admin/console"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <SlidersHorizontal className="size-5 text-indigo-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Admin Console</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Ops hub and triage screens
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/services"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ConciergeBell className="size-5 text-violet-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Services</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Amenities, maintenance, deliveries
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/inbox"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <Bell className="size-5 text-indigo-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Inbox</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Notifications and activity
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/community"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <Newspaper className="size-5 text-indigo-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Community</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Announcements, parking, guest stays
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/luxury"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ConciergeBell className="size-5 text-violet-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">Luxury</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Concierge and premium services
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/resident/requests"
              className="glass ring-glow group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:translate-y-[-2px] hover:border-white/20 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                  <ClipboardList className="size-5 text-indigo-200" />
                </span>
                <div>
                  <div className="text-lg font-bold">My requests</div>
                  <div className="text-sm leading-snug text-[color:var(--muted)]">
                    Concierge, maintenance, deliveries
                  </div>
                </div>
              </div>
              <ArrowRight className="size-5 text-white/70 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="mt-8 max-w-2xl text-xs leading-relaxed text-white/45">
          Tip: Add Firebase env vars for multi-device syncing. Otherwise it runs in a fast local mock mode.
        </div>
      </main>
    </div>
  );
}
