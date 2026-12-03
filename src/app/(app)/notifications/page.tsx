"use client";

import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Handshake, Mail, MessageCircle, Sparkles, UserPlus } from "lucide-react";
import { useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { EmailPreview } from "@/components/email-preview";
import { Sheet } from "@/components/ui/overlay";
import { Avatar, Button, Card, EmptyState, Tabs, cn } from "@/components/ui/primitives";
import { isWithinDay, timeAgo, useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import type { AppNotification } from "@/lib/types";

const ICON: Record<AppNotification["type"], React.ReactNode> = {
  request: <UserPlus size={14} />,
  accepted: <Handshake size={14} />,
  message: <MessageCircle size={14} />,
  match: <Sparkles size={14} />,
  system: <Bell size={14} />,
};

export default function NotificationsPage() {
  const me = useMe();
  const router = useRouter();
  const all = useStore((s) => s.notifications);
  const users = useStore((s) => s.users);
  const markAllRead = useStore((s) => s.markAllRead);
  const markRead = useStore((s) => s.markRead);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [preview, setPreview] = useState<AppNotification | null>(null);

  const mine = all
    .filter((n) => n.userId === me.id)
    .filter((n) => filter === "all" || !n.read)
    .sort((a, b) => b.at.localeCompare(a.at));
  const unread = all.filter((n) => n.userId === me.id && !n.read).length;

  const groups = [
    { label: "Today", items: mine.filter((n) => isWithinDay(n.at)) },
    { label: "Earlier", items: mine.filter((n) => !isWithinDay(n.at)) },
  ].filter((g) => g.items.length);

  return (
    <div className="max-w-2xl">
      <PageTitle
        title="Notifications"
        sub={unread ? `${unread} unread` : "You're all caught up"}
        action={
          unread > 0 && (
            <Button size="sm" variant="secondary" onClick={markAllRead}>
              <CheckCheck size={15} /> Mark all read
            </Button>
          )
        }
      />
      <Tabs
        className="mb-5 max-w-xs"
        value={filter}
        onChange={setFilter}
        tabs={[
          { value: "all", label: "All" },
          { value: "unread", label: "Unread", count: unread },
        ]}
      />

      {groups.length === 0 && (
        <Card>
          <EmptyState icon={<Bell />} title="Nothing new" body="We'll let you know about requests, messages and great new matches." />
        </Card>
      )}

      <div className="space-y-6">
        {groups.map((g) => (
          <section key={g.label}>
            <p className="mb-2 text-xs font-bold text-muted uppercase">{g.label}</p>
            <Card className="divide-y divide-line overflow-hidden">
              {g.items.map((n) => {
                const actor = users.find((u) => u.id === n.actorId);
                return (
                  <div key={n.id} className={cn("flex items-start gap-3 p-4", !n.read && "bg-brand-50/50")}>
                    <button
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      onClick={() => {
                        markRead(n.id);
                        router.push(n.href);
                      }}
                    >
                      <span className="relative">
                        {actor ? (
                          <Avatar name={actor.name} hue={actor.hue} size={42} />
                        ) : (
                          <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-brand-600 text-white">
                            <Bell size={18} />
                          </span>
                        )}
                        <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface text-brand-600 shadow">
                          {ICON[n.type]}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className={cn("block text-sm", !n.read && "font-semibold")}>{n.text}</span>
                        <span className="mt-0.5 block text-xs text-muted">{timeAgo(n.at)}</span>
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-2">
                      {n.emailed && (
                        <button
                          onClick={() => setPreview(n)}
                          title="Also sent by email. Click to preview"
                          className="flex items-center gap-1 rounded-full bg-ink/5 px-2 py-1 text-[11px] font-semibold text-muted hover:bg-ink/10 hover:text-ink"
                        >
                          <Mail size={12} /> Emailed
                        </button>
                      )}
                      {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
                    </div>
                  </div>
                );
              })}
            </Card>
          </section>
        ))}
      </div>

      <Sheet open={!!preview} onClose={() => setPreview(null)} title="Email preview">
        {preview && <EmailPreview n={preview} me={me} actor={users.find((u) => u.id === preview.actorId)} />}
      </Sheet>
    </div>
  );
}
