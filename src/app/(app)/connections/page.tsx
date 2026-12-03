"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Inbox, MessageCircle, Search, Send, UserMinus, Users } from "lucide-react";
import { useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { SkillChip } from "@/components/skills";
import { Avatar, Button, Card, EmptyState, Tabs } from "@/components/ui/primitives";
import { timeAgo, useMatchContext, useMe, useMyConnections } from "@/lib/hooks";
import { scoreMatch } from "@/lib/matching";
import { useStore } from "@/lib/store";
import type { Connection } from "@/lib/types";

type Tab = "network" | "incoming" | "sent";

export default function ConnectionsPage() {
  const { accepted, incoming, outgoing, other } = useMyConnections();
  const [tab, setTab] = useState<Tab>(incoming.length ? "incoming" : "network");

  return (
    <div>
      <PageTitle title="Your network" sub={`${accepted.length} connections across the pilot`} />
      <Tabs
        className="mb-5 max-w-md"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "network", label: "Connections" },
          { value: "incoming", label: "Requests", count: incoming.length },
          { value: "sent", label: "Sent" },
        ]}
      />
      {tab === "network" && <NetworkList list={accepted} other={other} />}
      {tab === "incoming" && <RequestList list={incoming} kind="incoming" />}
      {tab === "sent" && <RequestList list={outgoing} kind="sent" />}
    </div>
  );
}

function NetworkList({ list, other }: { list: Connection[]; other: (c: Connection) => string }) {
  const me = useMe();
  const users = useStore((s) => s.users);
  const weights = useStore((s) => s.weights);
  const openThread = useStore((s) => s.openThread);
  const remove = useStore((s) => s.removeConnection);
  const ctx = useMatchContext();
  const router = useRouter();
  const [q, setQ] = useState("");

  const rows = list
    .map((c) => ({ c, u: users.find((u) => u.id === other(c))! }))
    .filter(({ u }) => u && `${u.name} ${u.role} ${u.org}`.toLowerCase().includes(q.toLowerCase()));

  if (!list.length)
    return (
      <Card>
        <EmptyState icon={<Users />} title="No connections yet" body="Head to Discover to find people whose skills complement yours." action={<Button size="sm" href="/discover">Discover matches</Button>} />
      </Card>
    );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search your network"
          className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-100 focus:outline-none"
        />
      </div>
      {rows.map(({ c, u }) => {
        const m = scoreMatch(me, u, weights, ctx);
        return (
          <Card key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <Link href={`/profile/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar name={u.name} hue={u.hue} size={48} />
              <div className="min-w-0">
                <p className="font-bold">{u.name}</p>
                <p className="truncate text-xs text-muted">
                  {u.role} · {u.org} · connected {timeAgo(c.respondedAt ?? c.createdAt)}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {m.theyTeach.slice(0, 2).map((s) => (
                    <SkillChip key={s.skillId} skillId={s.skillId} kind="give" size="sm" />
                  ))}
                  {m.youTeach.slice(0, 2).map((s) => (
                    <SkillChip key={s.skillId} skillId={s.skillId} kind="get" size="sm" />
                  ))}
                </div>
              </div>
            </Link>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" aria-label={`Remove ${u.name}`} title="Remove connection" onClick={() => remove(u.id)}>
                <UserMinus size={16} />
              </Button>
              <Button size="sm" onClick={() => router.push(`/messages/${openThread(u.id)}`)}>
                <MessageCircle size={15} /> Message
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function RequestList({ list, kind }: { list: Connection[]; kind: "incoming" | "sent" }) {
  const users = useStore((s) => s.users);
  const respond = useStore((s) => s.respond);
  const withdraw = useStore((s) => s.withdraw);

  if (!list.length)
    return (
      <Card>
        <EmptyState
          icon={kind === "incoming" ? <Inbox /> : <Send />}
          title={kind === "incoming" ? "No requests waiting" : "No pending sent requests"}
          body={kind === "incoming" ? "When someone wants to connect, it'll show up here and in your notifications." : "Requests you send from Discover appear here until they're answered."}
        />
      </Card>
    );

  return (
    <div className="space-y-3">
      {list.map((c) => {
        const u = users.find((x) => x.id === (kind === "incoming" ? c.fromId : c.toId))!;
        return (
          <Card key={c.id} className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href={`/profile/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={u.name} hue={u.hue} size={48} />
                <div className="min-w-0">
                  <p className="font-bold">
                    {u.name} <span className="text-xs font-normal text-muted">· {timeAgo(c.createdAt)}</span>
                  </p>
                  <p className="truncate text-xs text-muted">
                    {u.role} · {u.org}
                  </p>
                </div>
              </Link>
              <div className="flex gap-2">
                {kind === "incoming" ? (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => respond(c.id, false)}>
                      Decline
                    </Button>
                    <Button size="sm" onClick={() => respond(c.id, true)}>
                      Accept
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => withdraw(c.id)}>
                    Withdraw
                  </Button>
                )}
              </div>
            </div>
            {c.note && <p className="mt-3 rounded-xl bg-canvas p-3 text-sm text-ink/85">“{c.note}”</p>}
          </Card>
        );
      })}
    </div>
  );
}
