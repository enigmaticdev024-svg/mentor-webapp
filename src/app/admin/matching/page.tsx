"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { DirectionBadge } from "@/components/match";
import { Avatar, Button, Card, MatchRing, SectionHeader, Select, Toggle } from "@/components/ui/primitives";
import { DEFAULT_WEIGHTS } from "@/lib/config";
import { ME_ID } from "@/lib/data/users";
import { useMatchContext } from "@/lib/hooks";
import { rankMatches } from "@/lib/matching";
import { useStore } from "@/lib/store";
import type { MatchWeights } from "@/lib/types";

type NumericKey = "reciprocity" | "goals" | "format" | "diversity" | "availability";

const SIGNALS: { key: NumericKey; label: string; body: string }[] = [
  {
    key: "reciprocity",
    label: "Reciprocal skill fit",
    body: "Harmonic mean of how well each person covers the other's wanted skills (priority × proficiency).",
  },
  { key: "goals", label: "Shared goals", body: "Overlap in development goals, e.g. both stepping into leadership." },
  { key: "format", label: "Format compatibility", body: "Video, in person, messaging or async in common." },
  {
    key: "diversity",
    label: "Diversity of perspective",
    body: "Boost for different industries, career stages and organisations.",
  },
  { key: "availability", label: "Availability fit", body: "Similar monthly time commitment." },
];

export default function MatchingRulesPage() {
  const weights = useStore((s) => s.weights);
  const setWeights = useStore((s) => s.setWeights);
  const users = useStore((s) => s.users);
  const ctx = useMatchContext();
  const [previewId, setPreviewId] = useState(ME_ID);

  const active = users.filter((u) => u.status === "active" && !u.isAdmin);
  const previewUser = users.find((u) => u.id === previewId) ?? active[0];
  const total = SIGNALS.reduce((n, s) => n + weights[s.key], 0);

  const preview = useMemo(
    () => rankMatches(previewUser, users, weights, ctx).slice(0, 6),
    [previewUser, users, weights, ctx],
  );
  const coverage = useMemo(() => {
    const counts = active.map((u) => rankMatches(u, users, weights, ctx).length);
    return {
      zero: counts.filter((n) => n === 0).length,
      avg: counts.reduce((a, b) => a + b, 0) / Math.max(1, counts.length),
    };
  }, [active, users, weights, ctx]);

  const set = (patch: Partial<MatchWeights>) => setWeights(patch);

  return (
    <div>
      <PageTitle
        title="Matching rules"
        sub="Transparent, configurable and explainable. Changes apply to every member's recommendations instantly."
        action={
          <Button size="sm" variant="secondary" onClick={() => setWeights(DEFAULT_WEIGHTS)}>
            <RotateCcw size={14} /> Defaults
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card className="p-5">
            <SectionHeader title="Signal weights" sub="Relative importance. Shares are normalised to 100%." />
            <div className="space-y-5">
              {SIGNALS.map((s) => (
                <div key={s.key}>
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <label htmlFor={s.key} className="text-sm font-semibold">
                      {s.label}
                    </label>
                    <span className="text-sm font-bold tabular-nums">
                      {total ? Math.round((weights[s.key] / total) * 100) : 0}%
                    </span>
                  </div>
                  <input
                    id={s.key}
                    type="range"
                    min={0}
                    max={100}
                    value={weights[s.key]}
                    onChange={(e) => set({ [s.key]: Number(e.target.value) })}
                    className="w-full accent-brand-600"
                  />
                  <p className="text-xs text-muted">{s.body}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader title="Guardrails" />
            <div className="divide-y divide-line">
              <Toggle
                checked={weights.requireReciprocal}
                onChange={(v) => set({ requireReciprocal: v })}
                label="Require a two-way exchange"
                description="When off, one-way mentoring matches are allowed (at a reduced score)."
              />
              <div className="py-3">
                <div className="mb-1 flex justify-between text-sm">
                  <label htmlFor="min" className="font-semibold">
                    Minimum match score shown
                  </label>
                  <span className="font-bold tabular-nums">{weights.minScore}</span>
                </div>
                <input
                  id="min"
                  type="range"
                  min={0}
                  max={90}
                  value={weights.minScore}
                  onChange={(e) => set({ minScore: Number(e.target.value) })}
                  className="w-full accent-brand-600"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">
              Always enforced: blocked pairs, suspended members, hidden profiles and existing connections are never
              recommended, and at least one meeting format must be shared.
            </p>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5">
            <SectionHeader title="Impact across the pilot" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-canvas p-3">
                <p className="text-2xl font-extrabold tabular-nums">{coverage.avg.toFixed(1)}</p>
                <p className="text-xs text-muted">avg. matches per member</p>
              </div>
              <div className={`rounded-xl p-3 ${coverage.zero ? "bg-amber-50" : "bg-canvas"}`}>
                <p className="text-2xl font-extrabold tabular-nums">{coverage.zero}</p>
                <p className="text-xs text-muted">members with no matches</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader title="Live preview" sub="Top recommendations for…" />
            <Select value={previewUser.id} onChange={(e) => setPreviewId(e.target.value)} className="mb-4">
              {active.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}: {u.role}
                </option>
              ))}
            </Select>
            <div className="space-y-2">
              {preview.map((m, i) => {
                const u = users.find((x) => x.id === m.userId)!;
                return (
                  <div key={m.userId} className="flex items-center gap-3 rounded-xl bg-canvas p-2.5">
                    <span className="w-4 text-xs font-bold text-muted">{i + 1}</span>
                    <Avatar name={u.name} hue={u.hue} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{u.name}</p>
                      <DirectionBadge match={m} />
                    </div>
                    <MatchRing score={m.score} size={42} />
                  </div>
                );
              })}
              {preview.length === 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  No matches under these rules. Try lowering the minimum score or allowing one-way matches.
                </p>
              )}
            </div>
          </Card>

          <Card className="bg-brand-50 p-5 shadow-none">
            <p className="flex items-center gap-2 text-sm font-bold text-brand-900">
              <Sparkles size={16} /> Ready for AI, not dependent on it
            </p>
            <p className="mt-1 text-xs text-brand-900/80">
              The rules engine is a pure, unit-tested function. Later, an embeddings-based similarity score can be
              added as one more weighted signal, with explanations kept intact and A/B tested against the rules
              baseline.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
