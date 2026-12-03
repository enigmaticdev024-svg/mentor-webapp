"use client";

import Link from "next/link";
import { ArrowRight, Check, Circle, Inbox, MessageCircle, Sparkles, Target, Users } from "lucide-react";
import { useMemo } from "react";
import { PageTitle } from "@/components/app-shell";
import { DirectionBadge, MatchReasons } from "@/components/match";
import { Avatar, Badge, Button, Card, EmptyState, MatchRing, ProgressBar, SectionHeader } from "@/components/ui/primitives";
import { GOALS } from "@/lib/data/taxonomy";
import { scoreMatch } from "@/lib/matching";
import { timeAgo, useMatchContext, useMatches, useMe, useMyConnections } from "@/lib/hooks";
import { useStore } from "@/lib/store";

export default function DashboardPage() {
  const me = useMe();
  const users = useStore((s) => s.users);
  const threads = useStore((s) => s.threads);
  const cohorts = useStore((s) => s.cohorts);
  const weights = useStore((s) => s.weights);
  const respond = useStore((s) => s.respond);
  const ctx = useMatchContext();
  const matches = useMatches();
  const { accepted, incoming, outgoing, other } = useMyConnections();
  const userById = (id: string) => users.find((u) => u.id === id);
  const first = me.name.split(" ")[0];
  const cohort = cohorts.find((c) => c.id === me.cohortId);

  const myThreads = threads
    .filter((t) => t.participantIds.includes(me.id) && t.messages.length)
    .sort((a, b) => b.messages.at(-1)!.at.localeCompare(a.messages.at(-1)!.at));

  // Exchange balance across my network: what I teach vs what I learn
  const balance = useMemo(() => {
    let teach = 0;
    let learn = 0;
    const learnSkills = new Set<string>();
    const teachSkills = new Set<string>();
    for (const c of accepted) {
      const o = users.find((u) => u.id === other(c));
      if (!o) continue;
      const m = scoreMatch(me, o, weights, ctx);
      teach += m.youTeach.length;
      learn += m.theyTeach.length;
      m.youTeach.forEach((s) => teachSkills.add(s.skillId));
      m.theyTeach.forEach((s) => learnSkills.add(s.skillId));
    }
    const covered = me.wanted.filter((w) => learnSkills.has(w.skillId)).length;
    return { teach, learn, covered, teachSkills, learnSkills };
  }, [accepted, users, me, weights, ctx, other]);

  const checklist = [
    { done: me.headline.length > 10, label: "Add a headline" },
    { done: me.bio.length > 40, label: "Write a short bio" },
    { done: me.offered.length >= 3, label: "Offer at least 3 skills" },
    { done: me.wanted.length >= 3, label: "Want at least 3 skills" },
    { done: me.goals.length > 0, label: "Choose your goals" },
    { done: accepted.length > 0, label: "Make your first connection" },
  ];
  const strength = checklist.filter((c) => c.done).length / checklist.length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <PageTitle
        title={`${greeting}, ${first}`}
        sub={`${cohort?.name ?? "Pilot"} · here's what's happening in your network`}
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<Users size={16} />} label="Connections" value={accepted.length} href="/connections" />
        <Stat icon={<Inbox size={16} />} label="Requests waiting" value={incoming.length} href="/connections" highlight={incoming.length > 0} />
        <Stat icon={<MessageCircle size={16} />} label="Conversations" value={myThreads.length} href="/messages" />
        <Stat icon={<Sparkles size={16} />} label="New matches" value={matches.length} href="/discover" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Top matches */}
          <section>
            <SectionHeader
              title="Your top matches"
              sub="Ranked by how much you can both gain"
              action={
                <Button size="sm" variant="soft" href="/discover">
                  Discover <ArrowRight size={14} />
                </Button>
              }
            />
            {matches.length === 0 ? (
              <Card>
                <EmptyState icon={<Sparkles />} title="You've seen everyone for now" body="New pilot members join every week. Try adding more skills to widen your matches." action={<Button size="sm" href="/me">Edit skills</Button>} />
              </Card>
            ) : (
              <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
                {matches.slice(0, 3).map((m) => {
                  const u = userById(m.userId)!;
                  return (
                    <Link key={m.userId} href={`/profile/${u.id}`} className="w-[78%] shrink-0 snap-start sm:w-auto">
                      <Card className="flex h-full flex-col p-4 transition hover:ring-2 hover:ring-brand-200">
                        <div className="flex items-start justify-between">
                          <Avatar name={u.name} hue={u.hue} size={48} />
                          <MatchRing score={m.score} size={48} />
                        </div>
                        <p className="mt-3 font-bold">{u.name}</p>
                        <p className="mb-2 truncate text-xs text-muted">{u.role}</p>
                        <DirectionBadge match={m} />
                        <div className="mt-3 text-[13px]">
                          <MatchReasons match={m} limit={2} />
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Requests */}
          <section>
            <SectionHeader title="Connection requests" sub={outgoing.length ? `${outgoing.length} sent, awaiting reply` : undefined} />
            <Card className="divide-y divide-line">
              {incoming.length === 0 && (
                <p className="p-4 text-sm text-muted">No pending requests. Nice and tidy ✨</p>
              )}
              {incoming.map((c) => {
                const u = userById(c.fromId)!;
                return (
                  <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <Link href={`/profile/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={u.name} hue={u.hue} size={44} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold">
                          {u.name} <span className="font-normal text-muted">· {timeAgo(c.createdAt)}</span>
                        </p>
                        {c.note && <p className="line-clamp-2 text-sm text-ink/75">“{c.note}”</p>}
                      </div>
                    </Link>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => respond(c.id, false)}>
                        Decline
                      </Button>
                      <Button size="sm" onClick={() => respond(c.id, true)}>
                        Accept
                      </Button>
                    </div>
                  </div>
                );
              })}
            </Card>
          </section>

          {/* Conversations */}
          <section>
            <SectionHeader
              title="Recent conversations"
              action={
                <Link href="/messages" className="text-sm font-semibold text-brand-700">
                  See all
                </Link>
              }
            />
            <Card className="divide-y divide-line">
              {myThreads.slice(0, 3).map((t) => {
                const u = userById(t.participantIds.find((p) => p !== me.id)!)!;
                const last = t.messages.at(-1)!;
                const unread = t.unreadFor.includes(me.id);
                return (
                  <Link key={t.id} href={`/messages/${t.id}`} className="flex items-center gap-3 p-4 hover:bg-canvas">
                    <Avatar name={u.name} hue={u.hue} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">{u.name}</p>
                      <p className={`truncate text-sm ${unread ? "font-semibold text-ink" : "text-muted"}`}>
                        {last.fromId === me.id && "You: "}
                        {last.text}
                      </p>
                    </div>
                    <span className="text-xs text-muted">{timeAgo(last.at)}</span>
                    {unread && <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
                  </Link>
                );
              })}
              {myThreads.length === 0 && <p className="p-4 text-sm text-muted">No conversations yet. Connect with a match to start one.</p>}
            </Card>
          </section>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          <Card className="p-5">
            <SectionHeader title="Exchange balance" sub="Across your current connections" />
            <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
              <div className="bg-give-500" style={{ flex: Math.max(balance.teach, 0.001) }} />
              <div className="bg-get-500" style={{ flex: Math.max(balance.learn, 0.001) }} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-2xl font-extrabold">{balance.teachSkills.size}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-2 w-2 rounded-full bg-give-500" /> skills you&apos;re sharing
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold">{balance.learnSkills.size}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-2 w-2 rounded-full bg-get-500" /> skills you&apos;re learning
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-xl bg-canvas p-3 text-xs text-ink/80">
              Your network covers <b>{balance.covered} of {me.wanted.length}</b> skills you want to learn.
              {balance.covered < me.wanted.length && " Discover can help close the gap."}
            </p>
          </Card>

          <Card className="p-5">
            <SectionHeader title="Profile strength" />
            <div className="mb-1 flex justify-between text-sm font-semibold">
              <span>{strength === 1 ? "All-star profile" : "Getting there"}</span>
              <span>{Math.round(strength * 100)}%</span>
            </div>
            <ProgressBar value={strength} />
            <ul className="mt-4 space-y-2">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-sm">
                  {c.done ? (
                    <Check size={16} className="text-give-600" />
                  ) : (
                    <Circle size={16} className="text-ink/25" />
                  )}
                  <span className={c.done ? "text-muted line-through" : ""}>{c.label}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <SectionHeader title="Your goals" />
            <div className="space-y-2">
              {me.goals.map((g) => {
                const allies = accepted.filter((c) => userById(other(c))?.goals.includes(g)).length;
                return (
                  <div key={g} className="flex items-center gap-3 rounded-xl bg-canvas p-3">
                    <Target size={16} className="text-brand-600" />
                    <span className="flex-1 text-sm font-semibold">{GOALS.find((x) => x.id === g)?.label}</span>
                    <Badge tone={allies ? "brand" : "neutral"}>{allies} in network</Badge>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  href,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link href={href}>
      <Card className={`p-4 transition hover:ring-2 hover:ring-brand-200 ${highlight ? "ring-2 ring-get-200" : ""}`}>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          {icon} {label}
        </p>
        <p className="mt-1 text-3xl font-extrabold tabular-nums">{value}</p>
      </Card>
    </Link>
  );
}
