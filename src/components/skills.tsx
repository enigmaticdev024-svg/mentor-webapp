"use client";

import { Check, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { LEVEL_LABEL, PRIORITY_LABEL } from "@/lib/config";
import { useSkillName } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import type { Level, OfferedSkill, Priority, WantedSkill } from "@/lib/types";
import { cn } from "./ui/primitives";

const DOTS = (n: number) => (
  <span className="flex gap-0.5" aria-hidden>
    {[1, 2, 3].map((i) => (
      <span key={i} className={cn("h-1.5 w-1.5 rounded-full", i <= n ? "bg-current" : "bg-current/25")} />
    ))}
  </span>
);

/** Teal = offered (can teach). Amber = wanted (wants to learn). */
export function SkillChip({
  skillId,
  kind,
  strength,
  highlight,
  size = "md",
}: {
  skillId: string;
  kind: "give" | "get";
  strength?: number;
  highlight?: boolean;
  size?: "sm" | "md";
}) {
  const name = useSkillName()(skillId);
  const title =
    strength === undefined
      ? name
      : kind === "give"
        ? `${name} · ${LEVEL_LABEL[strength as Level]}`
        : `${name} · ${PRIORITY_LABEL[strength as Priority]}`;
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        kind === "give"
          ? "border-give-200 bg-give-50 text-give-700"
          : "border-get-200 bg-get-50 text-get-700",
        highlight && (kind === "give" ? "ring-2 ring-give-500/40" : "ring-2 ring-get-500/40"),
      )}
    >
      {name}
      {strength !== undefined && DOTS(strength)}
    </span>
  );
}

export function SkillLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-give-500" /> Can share
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-get-500" /> Wants to learn
      </span>
      <span className="flex items-center gap-1.5">{DOTS(2)} level / priority</span>
    </div>
  );
}

type Picked = { skillId: string; strength: number };

/**
 * Searchable, category-grouped picker for the configurable taxonomy.
 * Used for both "skills I offer" (with proficiency) and "skills I want" (with priority).
 */
export function SkillPicker({
  kind,
  value,
  onChange,
  disabledIds = [],
  max = 6,
}: {
  kind: "give" | "get";
  value: Picked[];
  onChange: (v: Picked[]) => void;
  disabledIds?: string[];
  max?: number;
}) {
  const skills = useStore((s) => s.skills);
  const categories = useStore((s) => s.categories);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const name = useSkillName();
  const labels = kind === "give" ? LEVEL_LABEL : PRIORITY_LABEL;

  const visible = useMemo(
    () =>
      skills.filter(
        (s) =>
          s.active &&
          (cat === "all" || s.categoryId === cat) &&
          s.name.toLowerCase().includes(q.toLowerCase()),
      ),
    [skills, cat, q],
  );

  const picked = new Map(value.map((v) => [v.skillId, v.strength]));
  const toggle = (id: string) => {
    if (picked.has(id)) onChange(value.filter((v) => v.skillId !== id));
    else if (value.length < max) onChange([...value, { skillId: id, strength: 2 }]);
  };
  const setStrength = (id: string, strength: number) =>
    onChange(value.map((v) => (v.skillId === id ? { ...v, strength } : v)));

  const accent = kind === "give" ? "give" : "get";

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted uppercase">
            Selected ({value.length}/{max})
          </p>
          {value.map((v) => (
            <div
              key={v.skillId}
              className={cn(
                "flex flex-wrap items-center gap-2 rounded-xl border p-2.5",
                accent === "give" ? "border-give-200 bg-give-50" : "border-get-200 bg-get-50",
              )}
            >
              <span className="flex-1 text-sm font-semibold">{name(v.skillId)}</span>
              <div className="flex gap-1">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setStrength(v.skillId, n)}
                    className={cn(
                      "rounded-lg px-2 py-1 text-[11px] font-semibold transition",
                      v.strength === n
                        ? accent === "give"
                          ? "bg-give-600 text-white"
                          : "bg-get-600 text-white"
                        : "bg-white text-muted hover:text-ink",
                    )}
                  >
                    {labels[n]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label={`Remove ${name(v.skillId)}`}
                onClick={() => toggle(v.skillId)}
                className="rounded-full p-1 text-muted hover:bg-white hover:text-ink"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search skills…"
          className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-100 focus:outline-none"
        />
      </div>

      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
        {[{ id: "all", name: "All" }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition",
              cat === c.id ? "bg-ink text-white" : "bg-ink/5 text-muted hover:text-ink",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {visible.map((s) => {
          const on = picked.has(s.id);
          const disabled = disabledIds.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              disabled={disabled || (!on && value.length >= max)}
              onClick={() => toggle(s.id)}
              title={disabled ? "Already in your other list" : undefined}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium transition",
                on
                  ? accent === "give"
                    ? "border-give-500 bg-give-500 text-white"
                    : "border-get-500 bg-get-500 text-white"
                  : "border-line bg-surface text-ink hover:border-ink/30",
                "disabled:cursor-not-allowed disabled:opacity-40",
              )}
            >
              {on ? <Check size={14} /> : <Plus size={14} />}
              {s.name}
            </button>
          );
        })}
        {visible.length === 0 && (
          <p className="text-sm text-muted">
            No skills match “{q}”. In the full product, members can suggest new skills for admins to approve.
          </p>
        )}
      </div>
    </div>
  );
}

export const toOffered = (p: Picked[]): OfferedSkill[] =>
  p.map((x) => ({ skillId: x.skillId, level: x.strength as Level }));
export const toWanted = (p: Picked[]): WantedSkill[] =>
  p.map((x) => ({ skillId: x.skillId, priority: x.strength as Priority }));
export const fromOffered = (o: OfferedSkill[]): Picked[] =>
  o.map((x) => ({ skillId: x.skillId, strength: x.level }));
export const fromWanted = (w: WantedSkill[]): Picked[] =>
  w.map((x) => ({ skillId: x.skillId, strength: x.priority }));
