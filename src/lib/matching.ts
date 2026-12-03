/**
 * Reciprocal, rules-based, explainable matching.
 *
 * 1. Directional fit: how much of B's "wanted" list A can cover, weighted by
 *    B's priority and A's proficiency (0–1). Computed both ways.
 * 2. Reciprocity: harmonic mean of the two directions. A match that only
 *    works one way scores low. Both people should gain.
 * 3. Context signals: shared goals, compatible formats, availability fit,
 *    and diversity (cross-industry / career stage / organisation).
 * 4. Weighted sum → 0–100 score, plus human-readable reasons for every
 *    point awarded, so recommendations are never a black box.
 *
 * Pure functions with no I/O: easy to unit-test, and easy to run later in a
 * Postgres function or edge function, or to blend with an AI ranking model.
 */
import type {
  Availability,
  Level,
  MatchWeights,
  Priority,
  Skill,
  User,
} from "./types";

export interface SkillExchange {
  skillId: string;
  level: Level;
  priority: Priority;
}

export type MatchDirection = "mutual" | "you-mentor" | "they-mentor" | "none";

export interface MatchReason {
  kind: "give" | "get" | "goal" | "format" | "diversity" | "availability" | "caution";
  text: string;
}

export interface MatchBreakdown {
  reciprocity: number;
  goals: number;
  format: number;
  diversity: number;
  availability: number;
}

export interface MatchResult {
  userId: string;
  score: number; // 0-100
  eligible: boolean;
  direction: MatchDirection;
  giveFit: number; // how well *you* cover *their* needs (0-1)
  getFit: number; // how well *they* cover *your* needs (0-1)
  youTeach: SkillExchange[];
  theyTeach: SkillExchange[];
  sharedGoals: string[];
  sharedFormats: string[];
  breakdown: MatchBreakdown;
  reasons: MatchReason[];
}

export interface MatchContext {
  skills: Record<string, Skill>;
  goalLabels: Record<string, string>;
}

const LEVEL_FACTOR: Record<Level, number> = { 1: 0.55, 2: 0.8, 3: 1 };
const AVAIL_RANK: Record<Availability, number> = { light: 0, regular: 1, committed: 2 };

/** How well `giver` can meet `receiver`'s wanted skills (0–1). */
export function directionalFit(giver: User, receiver: User) {
  const offered = new Map(giver.offered.map((o) => [o.skillId, o.level]));
  let need = 0;
  let covered = 0;
  const items: SkillExchange[] = [];
  for (const w of receiver.wanted) {
    need += w.priority;
    const level = offered.get(w.skillId);
    if (level) {
      covered += w.priority * LEVEL_FACTOR[level];
      items.push({ skillId: w.skillId, level, priority: w.priority });
    }
  }
  items.sort((a, b) => b.priority - a.priority || b.level - a.level);
  return { fit: need === 0 ? 0 : Math.min(1, covered / need), items };
}

export function harmonicMean(a: number, b: number) {
  return a + b === 0 ? 0 : (2 * a * b) / (a + b);
}

function overlap<T>(a: T[], b: T[]) {
  const set = new Set(b);
  return a.filter((x) => set.has(x));
}

export function scoreMatch(
  me: User,
  other: User,
  weights: MatchWeights,
  ctx: MatchContext,
): MatchResult {
  const give = directionalFit(me, other);
  const get = directionalFit(other, me);
  const first = other.name.split(" ")[0];
  const skillName = (id: string) => ctx.skills[id]?.name ?? id;
  const list = (items: SkillExchange[]) =>
    items.slice(0, 2).map((i) => skillName(i.skillId)).join(" & ");

  // --- Reciprocity -------------------------------------------------------
  const mutual = harmonicMean(give.fit, get.fit);
  const oneWay = Math.max(give.fit, get.fit) * 0.5;
  const reciprocity = weights.requireReciprocal ? mutual : Math.max(mutual, oneWay);

  let direction: MatchDirection = "none";
  if (give.items.length && get.items.length) direction = "mutual";
  else if (give.items.length) direction = "you-mentor";
  else if (get.items.length) direction = "they-mentor";

  // --- Context signals ---------------------------------------------------
  const sharedGoals = overlap(me.goals, other.goals);
  const goals =
    Math.min(me.goals.length, other.goals.length) === 0
      ? 0
      : sharedGoals.length / Math.min(me.goals.length, other.goals.length);

  const sharedFormats = overlap(me.formats, other.formats);
  const format =
    Math.min(me.formats.length, other.formats.length) === 0
      ? 0
      : sharedFormats.length / Math.min(me.formats.length, other.formats.length);

  const sameOrg = me.org.trim().toLowerCase() === other.org.trim().toLowerCase();
  const diversity =
    (me.industry !== other.industry ? 0.45 : 0) +
    (me.careerStage !== other.careerStage ? 0.3 : 0) +
    (!sameOrg ? 0.25 : 0);

  const availGap = Math.abs(AVAIL_RANK[me.availability] - AVAIL_RANK[other.availability]);
  const availability = availGap === 0 ? 1 : availGap === 1 ? 0.6 : 0.25;

  const breakdown: MatchBreakdown = { reciprocity, goals, format, diversity, availability };

  const total =
    weights.reciprocity + weights.goals + weights.format + weights.diversity + weights.availability;
  const raw =
    total === 0
      ? 0
      : (weights.reciprocity * reciprocity +
          weights.goals * goals +
          weights.format * format +
          weights.diversity * diversity +
          weights.availability * availability) /
        total;

  const eligible =
    (weights.requireReciprocal ? direction === "mutual" : direction !== "none") &&
    sharedFormats.length > 0;

  // --- Explanations ------------------------------------------------------
  const reasons: MatchReason[] = [];
  if (give.items.length)
    reasons.push({ kind: "give", text: `You can help ${first} with ${list(give.items)}` });
  if (get.items.length)
    reasons.push({ kind: "get", text: `${first} can help you with ${list(get.items)}` });
  if (sharedGoals.length)
    reasons.push({
      kind: "goal",
      text: `You both want to ${sharedGoals
        .slice(0, 2)
        .map((g) => (ctx.goalLabels[g] ?? g).toLowerCase())
        .join(" and ")}`,
    });
  if (me.industry !== other.industry)
    reasons.push({
      kind: "diversity",
      text: `Fresh perspective: ${other.industry} × ${me.industry}`,
    });
  if (sharedFormats.length)
    reasons.push({
      kind: "format",
      text: `You both like ${sharedFormats.length > 1 ? "several of the same formats" : "the same meeting format"}`,
    });
  if (availGap === 0)
    reasons.push({ kind: "availability", text: "Similar time commitment each month" });
  if (sameOrg)
    reasons.push({ kind: "caution", text: "Same organisation, so ranked a little lower to widen your network" });
  if (!sharedFormats.length)
    reasons.push({ kind: "caution", text: "No meeting format in common" });

  return {
    userId: other.id,
    // Square-root calibration: a solid two-way match lands ~70-90 rather
    // than ~50, which reads better to users without changing the ordering.
    score: Math.round(Math.sqrt(raw) * 100),
    eligible,
    direction,
    giveFit: give.fit,
    getFit: get.fit,
    youTeach: give.items,
    theyTeach: get.items,
    sharedGoals,
    sharedFormats,
    breakdown,
    reasons,
  };
}

export interface RankOptions {
  exclude?: Set<string>;
}

/** Rank every eligible candidate for `me`. */
export function rankMatches(
  me: User,
  candidates: User[],
  weights: MatchWeights,
  ctx: MatchContext,
  opts: RankOptions = {},
): MatchResult[] {
  return candidates
    .filter(
      (u) =>
        u.id !== me.id &&
        u.status === "active" &&
        u.discoverable &&
        !u.isAdmin &&
        !opts.exclude?.has(u.id),
    )
    .map((u) => scoreMatch(me, u, weights, ctx))
    .filter((m) => m.eligible && m.score >= weights.minScore)
    .sort((a, b) => b.score - a.score);
}

export const DIRECTION_LABEL: Record<MatchDirection, string> = {
  mutual: "Two-way exchange",
  "you-mentor": "You'd mentor",
  "they-mentor": "They'd mentor you",
  none: "No skill overlap",
};
