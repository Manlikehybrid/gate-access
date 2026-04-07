"use client";

import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getCommunityStore } from "@/lib/community";
import { getEventsStore } from "@/lib/events";

export default function AnnouncementsPage() {
  const store = React.useMemo(() => getCommunityStore(), []);
  const events = React.useMemo(() => getEventsStore(), []);

  const [building, setBuilding] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [rows, setRows] = React.useState<Array<{ id: string; title: string; body: string; building?: string | null; createdAt: number }>>([]);

  async function refresh() {
    const b = building.trim() || null;
    const list = await store.listAnnouncements({ limit: 25, building: b });
    setRows(list);
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create() {
    if (!title.trim() || !body.trim()) return;
    const rec = await store.createAnnouncement({
      building: building.trim() || null,
      title: title.trim(),
      body: body.trim(),
    });
    void events.logEvent({
      type: "announcement_posted",
      building: rec.building ?? null,
      message: `Announcement posted: ${rec.title}`,
    });
    setTitle("");
    setBody("");
    await refresh();
  }

  return (
    <AppShell title="Announcements" subtitle="Phase 3 foundation (community news feed).">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Post announcement</div>
          <div className="mt-4 grid gap-2">
            <input
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Building (optional)"
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Title"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[120px] rounded-2xl bg-black/25 px-3 py-3 text-sm font-semibold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Announcement details…"
            />
            <Button onClick={create} disabled={!title.trim() || !body.trim()}>
              Post
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-semibold text-white/80">Feed</div>
          <div className="mt-4 grid gap-2">
            {rows.length === 0 ? (
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/55 ring-1 ring-white/10">
                No announcements yet.
              </div>
            ) : (
              rows.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div className="text-lg font-extrabold">{r.title}</div>
                  <div className="mt-2 text-sm text-white/75 whitespace-pre-wrap">{r.body}</div>
                  <div className="mt-3 text-xs text-white/50">
                    {r.building ? `${r.building} • ` : ""}
                    {new Date(r.createdAt).toLocaleString()}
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

