"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { timeAgo, useBlockedIds, useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { Avatar, Button, Card, EmptyState, cn } from "./ui/primitives";

export function ThreadList() {
  const me = useMe();
  const users = useStore((s) => s.users);
  const threads = useStore((s) => s.threads);
  const blocked = useBlockedIds();
  const pathname = usePathname();

  const mine = threads
    .filter((t) => t.participantIds.includes(me.id))
    .filter((t) => !t.participantIds.some((p) => blocked.has(p)))
    // New (empty) conversations float to the top so fresh connections get a hello.
    .sort((a, b) => (b.messages.at(-1)?.at ?? "9999").localeCompare(a.messages.at(-1)?.at ?? "9999"));

  return (
    <div>
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight lg:text-3xl">Messages</h1>
      {mine.length === 0 ? (
        <Card>
          <EmptyState icon={<MessageCircle />} title="No conversations yet" body="Once you connect with someone, you can chat here, with prompts to help you start." action={<Button size="sm" href="/connections">Go to network</Button>} />
        </Card>
      ) : (
        <Card className="divide-y divide-line overflow-hidden">
          {mine.map((t) => {
            const u = users.find((x) => x.id === t.participantIds.find((p) => p !== me.id))!;
            const last = t.messages.at(-1);
            const unread = t.unreadFor.includes(me.id);
            return (
              <Link
                key={t.id}
                href={`/messages/${t.id}`}
                className={cn("flex items-center gap-3 p-4 hover:bg-canvas", pathname === `/messages/${t.id}` && "bg-brand-50")}
              >
                <Avatar name={u.name} hue={u.hue} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className={cn("truncate text-sm", unread ? "font-extrabold" : "font-bold")}>{u.name}</p>
                    {last && <span className="shrink-0 text-[11px] text-muted">{timeAgo(last.at)}</span>}
                  </div>
                  {last ? (
                    <p className={cn("truncate text-sm", unread ? "font-semibold text-ink" : "text-muted")}>
                      {last.fromId === me.id && "You: "}
                      {last.text}
                    </p>
                  ) : (
                    <p className="truncate text-sm font-semibold text-brand-700">New connection: say hello 👋</p>
                  )}
                </div>
                {unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" />}
              </Link>
            );
          })}
        </Card>
      )}
    </div>
  );
}
