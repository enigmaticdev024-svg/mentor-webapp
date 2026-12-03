"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Handshake, Info, Layers, List, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { DirectionBadge, MatchCard, MatchReasons } from "@/components/match";
import { SkillChip } from "@/components/skills";
import { Sheet } from "@/components/ui/overlay";
import { Avatar, Badge, Button, Card, EmptyState, MatchRing, Select, Tabs, cn } from "@/components/ui/primitives";
import { FORMAT_LABEL, INDUSTRIES, STAGE_LABEL } from "@/lib/config";
import { useBlockedIds, useMatchContext, useMatches, useMe } from "@/lib/hooks";
import { scoreMatch, type MatchResult } from "@/lib/matching";
import { useStore } from "@/lib/store";
import type { CareerStage, Format, User } from "@/lib/types";

interface Filters {
  category: string;
  industry: string;
  stage: string;
  format: string;
  direction: "all" | "mutual";
}
const NO_FILTERS: Filters = { category: "all", industry: "all", stage: "all", format: "all", direction: "all" };

function applyFilters(list: { user: User; match: MatchResult }[], f: Filters, skillCat: (id: string) => string | undefined) {
  return list.filter(({ user, match }) => {
    if (f.industry !== "all" && user.industry !== f.industry) return false;
    if (f.stage !== "all" && user.careerStage !== f.stage) return false;
    if (f.format !== "all" && !user.formats.includes(f.format as Format)) return false;
    if (f.direction === "mutual" && match.direction !== "mutual") return false;
    if (f.category !== "all") {
      const all = [...user.offered.map((o) => o.skillId), ...user.wanted.map((w) => w.skillId)];
      if (!all.some((id) => skillCat(id) === f.category)) return false;
    }
    return true;
  });
}

export default function DiscoverPage() {
  const [mode, setMode] = useState<"swipe" | "browse">("swipe");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const ctx = useMatchContext();
  const activeFilters = Object.entries(filters).filter(([k, v]) => v !== NO_FILTERS[k as keyof Filters]).length;

  return (
    <div>
      <PageTitle
        title="Discover"
        sub="People who can help you, and who you can help in return"
        action={
          <Button variant="secondary" size="sm" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontal size={15} /> Filters
            {activeFilters > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[11px] text-white">{activeFilters}</span>}
          </Button>
        }
      />
      <Tabs
        className="mb-5 max-w-xs"
        value={mode}
        onChange={setMode}
        tabs={[
          { value: "swipe", label: "Swipe" },
          { value: "browse", label: "Browse & search" },
        ]}
      />

      {mode === "swipe" ? (
        <SwipeDeck filters={filters} skillCat={(id) => ctx.skills[id]?.categoryId} />
      ) : (
        <Browse filters={filters} skillCat={(id) => ctx.skills[id]?.categoryId} />
      )}

      <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} value={filters} onChange={setFilters} />
    </div>
  );
}

/* --------------------------------------------------------------- Swipe deck */

function SwipeDeck({ filters, skillCat }: { filters: Filters; skillCat: (id: string) => string | undefined }) {
  const matches = useMatches();
  const users = useStore((s) => s.users);
  const connect = useStore((s) => s.connect);
  const pass = useStore((s) => s.pass);
  const undoPass = useStore((s) => s.undoPass);
  const [dir, setDir] = useState(0);
  const [lastPassed, setLastPassed] = useState<string | null>(null);

  const deck = useMemo(
    () =>
      applyFilters(
        matches.map((m) => ({ match: m, user: users.find((u) => u.id === m.userId)! })),
        filters,
        skillCat,
      ),
    [matches, users, filters, skillCat],
  );

  const top = deck[0];

  const decide = (d: 1 | -1) => {
    if (!top) return;
    setDir(d);
    if (d === 1) {
      const first = top.user.name.split(" ")[0];
      connect(top.user.id, `Hi ${first}, our skills look really complementary. Would you like to connect?`);
      setLastPassed(null);
    } else {
      pass(top.user.id);
      setLastPassed(top.user.id);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select, [role=dialog]")) return;
      if (e.key === "ArrowRight") decide(1);
      if (e.key === "ArrowLeft") decide(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!top) {
    return (
      <Card className="mx-auto max-w-md">
        <EmptyState
          icon={<Sparkles />}
          title="You're all caught up"
          body="You've seen every match for your current skills and filters. New members join each week."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {lastPassed && (
                <Button variant="secondary" size="sm" onClick={() => { undoPass(lastPassed); setLastPassed(null); }}>
                  <RotateCcw size={14} /> Undo last pass
                </Button>
              )}
              <Button size="sm" href="/me">
                Add more skills
              </Button>
            </div>
          }
        />
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-2 flex items-center justify-between text-xs text-muted">
        <span>
          <b className="text-ink">{deck.length}</b> matches · strongest first
        </span>
        <span className="hidden sm:inline">Tip: use ← → keys</span>
      </div>
      <div className="relative h-[calc(100dvh-27rem)] min-h-[380px] lg:h-[min(640px,calc(100dvh-17rem))]">
        {deck[1] && (
          <div className="absolute inset-0 translate-y-3 scale-[0.95] opacity-70">
            <Card className="h-full overflow-hidden">
              <MatchCard user={deck[1].user} match={deck[1].match} />
            </Card>
          </div>
        )}
        <AnimatePresence custom={dir} initial={false}>
          <SwipeCard key={top.user.id} user={top.user} match={top.match} onDecide={decide} />
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          onClick={() => decide(-1)}
          aria-label="Pass"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted shadow-[var(--shadow-card)] transition hover:scale-105 hover:text-red-500"
        >
          <X size={26} />
        </button>
        <Link
          href={`/profile/${top.user.id}`}
          aria-label="View full profile"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-muted shadow-[var(--shadow-card)] hover:text-brand-600"
        >
          <Info size={20} />
        </Link>
        <button
          onClick={() => decide(1)}
          aria-label="Connect"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-[var(--shadow-pop)] transition hover:scale-105 hover:bg-brand-700"
        >
          <Handshake size={26} />
        </button>
      </div>
      {lastPassed && (
        <div className="mt-3 text-center">
          <button
            onClick={() => {
              undoPass(lastPassed);
              setLastPassed(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
          >
            <RotateCcw size={12} /> Undo pass
          </button>
        </div>
      )}
    </div>
  );
}

const variants = {
  enter: { scale: 0.95, y: 12, opacity: 0.7 },
  center: { scale: 1, y: 0, opacity: 1, x: 0, rotate: 0 },
  exit: (d: number) => ({ x: d * 520, rotate: d * 18, opacity: 0, transition: { duration: 0.3 } }),
};

function SwipeCard({
  user,
  match,
  onDecide,
}: {
  user: User;
  match: MatchResult;
  onDecide: (d: 1 | -1) => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const connectOpacity = useTransform(x, [30, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -30], [1, 0]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110 || info.velocity.x > 600) onDecide(1);
    else if (info.offset.x < -110 || info.velocity.x < -600) onDecide(-1);
  };

  return (
    <motion.div
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={onDragEnd}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
    >
      <Card className="relative h-full overflow-hidden shadow-[var(--shadow-pop)]">
        <MatchCard user={user} match={match} />
        <motion.span
          style={{ opacity: connectOpacity }}
          className="pointer-events-none absolute top-6 left-5 -rotate-12 rounded-xl border-4 border-give-500 px-3 py-1 text-2xl font-black text-give-600"
        >
          CONNECT
        </motion.span>
        <motion.span
          style={{ opacity: passOpacity }}
          className="pointer-events-none absolute top-6 right-5 rotate-12 rounded-xl border-4 border-red-400 px-3 py-1 text-2xl font-black text-red-500"
        >
          PASS
        </motion.span>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ Browse */

function Browse({ filters, skillCat }: { filters: Filters; skillCat: (id: string) => string | undefined }) {
  const me = useMe();
  const users = useStore((s) => s.users);
  const weights = useStore((s) => s.weights);
  const blocked = useBlockedIds();
  const ctx = useMatchContext();
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("list");

  const results = useMemo(() => {
    const all = users
      .filter((u) => u.id !== me.id && u.status === "active" && u.discoverable && !u.isAdmin && !blocked.has(u.id))
      .map((u) => ({ user: u, match: scoreMatch(me, u, weights, ctx) }));
    const term = q.trim().toLowerCase();
    const searched = term
      ? all.filter(({ user }) =>
          [
            user.name,
            user.role,
            user.org,
            user.industry,
            user.headline,
            ...user.offered.map((o) => ctx.skills[o.skillId]?.name ?? ""),
            ...user.wanted.map((w) => ctx.skills[w.skillId]?.name ?? ""),
          ]
            .join(" ")
            .toLowerCase()
            .includes(term),
        )
      : all;
    return applyFilters(searched, filters, skillCat).sort((a, b) => b.match.score - a.match.score);
  }, [users, me, weights, ctx, q, filters, skillCat, blocked]);

  return (
    <div>
      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, skill, role or organisation…"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-100 focus:outline-none"
          />
        </div>
        <div className="hidden gap-1 rounded-xl bg-ink/5 p-1 sm:flex">
          {(["list", "grid"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-label={`${v} view`}
              className={cn("rounded-lg px-2.5", view === v ? "bg-surface shadow-sm" : "text-muted")}
            >
              {v === "list" ? <List size={16} /> : <Layers size={16} />}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-3 text-xs text-muted">
        {results.length} members · search covers the whole pilot, including one-way matches
      </p>
      <div className={cn("grid gap-3", view === "grid" ? "sm:grid-cols-2" : "")}>
        {results.map(({ user, match }) => (
          <Link key={user.id} href={`/profile/${user.id}`}>
            <Card className="flex gap-4 p-4 transition hover:ring-2 hover:ring-brand-200">
              <Avatar name={user.name} hue={user.hue} size={52} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold">{user.name}</p>
                  {match.direction !== "none" && <DirectionBadge match={match} />}
                </div>
                <p className="truncate text-xs text-muted">
                  {user.role} · {user.org} · {user.industry}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {user.offered.slice(0, 3).map((o) => (
                    <SkillChip key={o.skillId} skillId={o.skillId} kind="give" size="sm" highlight={match.theyTeach.some((t) => t.skillId === o.skillId)} />
                  ))}
                  {user.wanted.slice(0, 2).map((w) => (
                    <SkillChip key={w.skillId} skillId={w.skillId} kind="get" size="sm" highlight={match.youTeach.some((t) => t.skillId === w.skillId)} />
                  ))}
                </div>
                {view === "list" && match.direction !== "none" && (
                  <div className="mt-2 hidden text-[13px] sm:block">
                    <MatchReasons match={match} limit={2} />
                  </div>
                )}
              </div>
              {match.direction !== "none" ? <MatchRing score={match.score} size={48} /> : <Badge>No overlap</Badge>}
            </Card>
          </Link>
        ))}
        {results.length === 0 && (
          <Card>
            <EmptyState icon={<Search />} title="No members found" body="Try a different search or clear your filters." />
          </Card>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Filters */

function FilterSheet({
  open,
  onClose,
  value,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: Filters;
  onChange: (f: Filters) => void;
}) {
  const categories = useStore((s) => s.categories);
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) setDraft(value);
  }, [open, value]);
  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filter matches"
      footer={
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={() => setDraft(NO_FILTERS)}>
            Clear all
          </Button>
          <Button
            onClick={() => {
              onChange(draft);
              onClose();
            }}
          >
            Show results
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-sm font-semibold">Exchange type</p>
          <Tabs
            value={draft.direction}
            onChange={(v) => set({ direction: v })}
            tabs={[
              { value: "all", label: "All matches" },
              { value: "mutual", label: "Two-way only" },
            ]}
          />
        </div>
        <FilterSelect label="Skill category" value={draft.category} onChange={(v) => set({ category: v })} options={categories.map((c) => [c.id, c.name])} />
        <FilterSelect label="Industry" value={draft.industry} onChange={(v) => set({ industry: v })} options={INDUSTRIES.map((i) => [i, i])} />
        <FilterSelect
          label="Career stage"
          value={draft.stage}
          onChange={(v) => set({ stage: v })}
          options={(Object.keys(STAGE_LABEL) as CareerStage[]).map((s) => [s, STAGE_LABEL[s]])}
        />
        <FilterSelect
          label="Meeting format"
          value={draft.format}
          onChange={(v) => set({ format: v })}
          options={(Object.keys(FORMAT_LABEL) as Format[]).map((f) => [f, FORMAT_LABEL[f]])}
        />
      </div>
    </Sheet>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">Any</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </Select>
    </label>
  );
}
