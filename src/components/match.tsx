"use client";

import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CalendarClock,
  Globe2,
  MapPin,
  Target,
  Video,
} from "lucide-react";
import { DIRECTION_LABEL, type MatchReason, type MatchResult } from "@/lib/matching";
import { STAGE_LABEL } from "@/lib/config";
import type { User } from "@/lib/types";
import { Avatar, Badge, MatchRing, cn } from "./ui/primitives";
import { SkillChip } from "./skills";

export function DirectionBadge({ match }: { match: MatchResult }) {
  const Icon =
    match.direction === "mutual"
      ? ArrowLeftRight
      : match.direction === "you-mentor"
        ? ArrowUpRight
        : ArrowDownLeft;
  return (
    <Badge tone={match.direction === "mutual" ? "brand" : "neutral"}>
      <Icon size={12} />
      {DIRECTION_LABEL[match.direction]}
    </Badge>
  );
}

const REASON_ICON: Record<MatchReason["kind"], React.ReactNode> = {
  give: <ArrowUpRight size={14} />,
  get: <ArrowDownLeft size={14} />,
  goal: <Target size={14} />,
  diversity: <Globe2 size={14} />,
  format: <Video size={14} />,
  availability: <CalendarClock size={14} />,
  caution: <AlertTriangle size={14} />,
};

const REASON_TONE: Record<MatchReason["kind"], string> = {
  // Colour follows the other person's profile: teal = they offer, amber = they want.
  give: "bg-get-50 text-get-700",
  get: "bg-give-50 text-give-700",
  goal: "bg-brand-50 text-brand-700",
  diversity: "bg-sky-50 text-sky-700",
  format: "bg-ink/5 text-muted",
  availability: "bg-ink/5 text-muted",
  caution: "bg-amber-50 text-amber-700",
};

/** "Why you matched": every point of the score has a plain-English reason. */
export function MatchReasons({ match, limit }: { match: MatchResult; limit?: number }) {
  const reasons = limit ? match.reasons.slice(0, limit) : match.reasons;
  return (
    <ul className="space-y-1.5">
      {reasons.map((r, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-ink">
          <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md", REASON_TONE[r.kind])}>
            {REASON_ICON[r.kind]}
          </span>
          <span>{r.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function ScoreBreakdown({ match }: { match: MatchResult }) {
  const rows: [string, number][] = [
    ["Reciprocity (both gain)", match.breakdown.reciprocity],
    ["Shared goals", match.breakdown.goals],
    ["Format fit", match.breakdown.format],
    ["Diversity of perspective", Math.min(1, match.breakdown.diversity)],
    ["Availability fit", match.breakdown.availability],
  ];
  return (
    <div className="space-y-2">
      {rows.map(([label, v]) => (
        <div key={label} className="flex items-center gap-3 text-xs">
          <span className="w-40 shrink-0 text-muted">{label}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/8">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.round(v * 100)}%` }} />
          </div>
          <span className="w-8 text-right font-semibold tabular-nums">{Math.round(v * 100)}</span>
        </div>
      ))}
    </div>
  );
}

/** The two halves of a skills exchange. */
export function Exchange({ match, other }: { match: MatchResult; other: User }) {
  const first = other.name.split(" ")[0];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-2xl bg-give-50/70 p-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-give-700 uppercase">
          <ArrowDownLeft size={14} /> {first} can help you with
        </p>
        <div className="flex flex-wrap gap-1.5">
          {match.theyTeach.length ? (
            match.theyTeach.map((s) => <SkillChip key={s.skillId} skillId={s.skillId} kind="give" strength={s.level} />)
          ) : (
            <span className="text-xs text-muted">Nothing on your wanted list yet</span>
          )}
        </div>
      </div>
      <div className="rounded-2xl bg-get-50/70 p-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-get-700 uppercase">
          <ArrowUpRight size={14} /> You can help {first} with
        </p>
        <div className="flex flex-wrap gap-1.5">
          {match.youTeach.length ? (
            match.youTeach.map((s) => <SkillChip key={s.skillId} skillId={s.skillId} kind="get" strength={s.priority} />)
          ) : (
            <span className="text-xs text-muted">Nothing on their wanted list yet</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function PersonMeta({ user, compact }: { user: User; compact?: boolean }) {
  return (
    <div className={cn("flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted", compact && "gap-x-2")}>
      <span className="flex items-center gap-1">
        <Building2 size={12} /> {user.industry}
      </span>
      <span className="flex items-center gap-1">
        <MapPin size={12} /> {user.location}
      </span>
      {!compact && <span>{STAGE_LABEL[user.careerStage]}</span>}
    </div>
  );
}

/** The card shown in the discovery deck and list view. */
export function MatchCard({ user, match }: { user: User; match: MatchResult }) {
  return (
    <div className="flex h-full flex-col">
      <div className="relative h-28 shrink-0 overflow-hidden rounded-t-[var(--radius-card)]"
        style={{
          background: `linear-gradient(135deg, hsl(${user.hue} 75% 92%), hsl(${(user.hue + 60) % 360} 70% 88%))`,
        }}
      >
        <div className="absolute top-3 right-3">
          <DirectionBadge match={match} />
        </div>
      </div>
      <div className="relative z-10 -mt-12 flex items-end justify-between px-5">
        <Avatar name={user.name} hue={user.hue} size={84} className="ring-4 ring-surface" />
        <div className="rounded-full bg-surface p-1 shadow-sm">
          <MatchRing score={match.score} size={60} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pt-3 pb-5">
        <div>
          <h3 className="text-xl font-extrabold">
            {user.name}{" "}
            {user.pronouns && <span className="text-sm font-medium text-muted">({user.pronouns})</span>}
          </h3>
          <p className="text-sm font-medium text-ink/80">
            {user.role} · {user.org}
          </p>
          <div className="mt-1">
            <PersonMeta user={user} compact />
          </div>
        </div>
        <p className="text-sm text-ink/80 italic">“{user.headline}”</p>
        <Exchange match={match} other={user} />
        <div>
          <p className="mb-1.5 text-xs font-bold text-muted uppercase">Why you matched</p>
          <MatchReasons match={match} limit={4} />
        </div>
      </div>
    </div>
  );
}
