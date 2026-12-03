import { describe, expect, it } from "vitest";
import { DEFAULT_WEIGHTS } from "./config";
import { SEED_SKILLS, GOALS } from "./data/taxonomy";
import { SEED_USERS, ME_ID } from "./data/users";
import { directionalFit, harmonicMean, rankMatches, scoreMatch } from "./matching";
import type { User } from "./types";

const ctx = {
  skills: Object.fromEntries(SEED_SKILLS.map((s) => [s.id, s])),
  goalLabels: Object.fromEntries(GOALS.map((g) => [g.id, g.label])),
};

const base: User = {
  ...SEED_USERS.find((u) => u.id === ME_ID)!,
  id: "a",
  name: "Alex A",
  offered: [{ skillId: "python", level: 3 }],
  wanted: [{ skillId: "public-speaking", priority: 3 }],
};

const make = (over: Partial<User>): User => ({ ...base, ...over });

describe("directionalFit", () => {
  it("is 1 when every wanted skill is covered at expert level", () => {
    const giver = make({ offered: [{ skillId: "public-speaking", level: 3 }] });
    expect(directionalFit(giver, base).fit).toBe(1);
  });

  it("weights by priority and proficiency", () => {
    const receiver = make({
      wanted: [
        { skillId: "sql", priority: 3 },
        { skillId: "cloud", priority: 1 },
      ],
    });
    const coversTop = make({ offered: [{ skillId: "sql", level: 3 }] });
    const coversLow = make({ offered: [{ skillId: "cloud", level: 3 }] });
    expect(directionalFit(coversTop, receiver).fit).toBeGreaterThan(
      directionalFit(coversLow, receiver).fit,
    );
  });
});

describe("reciprocity", () => {
  it("harmonic mean punishes one-sided matches", () => {
    expect(harmonicMean(1, 0)).toBe(0);
    expect(harmonicMean(0.5, 0.5)).toBeCloseTo(0.5);
    expect(harmonicMean(0.9, 0.1)).toBeLessThan(0.5 * (0.9 + 0.1));
  });

  it("ranks a two-way exchange above a one-way one", () => {
    const mutual = make({
      id: "m",
      name: "Mutual M",
      offered: [{ skillId: "public-speaking", level: 3 }],
      wanted: [{ skillId: "python", priority: 3 }],
    });
    const oneWay = make({
      id: "o",
      name: "One-way O",
      offered: [{ skillId: "public-speaking", level: 3 }],
      wanted: [{ skillId: "esg", priority: 3 }],
    });
    const lenient = { ...DEFAULT_WEIGHTS, requireReciprocal: false, minScore: 0 };
    const ranked = rankMatches(base, [oneWay, mutual], lenient, ctx);
    expect(ranked[0].userId).toBe("m");
    expect(ranked[0].direction).toBe("mutual");
  });

  it("excludes one-way matches when reciprocity is required", () => {
    const oneWay = make({
      id: "o",
      name: "One-way O",
      offered: [{ skillId: "public-speaking", level: 3 }],
      wanted: [{ skillId: "esg", priority: 3 }],
    });
    expect(rankMatches(base, [oneWay], DEFAULT_WEIGHTS, ctx)).toHaveLength(0);
  });
});

describe("explainability & safety", () => {
  it("explains both directions of the exchange", () => {
    const other = make({
      id: "b",
      name: "Blair B",
      offered: [{ skillId: "public-speaking", level: 2 }],
      wanted: [{ skillId: "python", priority: 2 }],
    });
    const r = scoreMatch(base, other, DEFAULT_WEIGHTS, ctx);
    const kinds = r.reasons.map((x) => x.kind);
    expect(kinds).toContain("give");
    expect(kinds).toContain("get");
    expect(r.reasons.find((x) => x.kind === "give")!.text).toContain("Python");
  });

  it("never recommends blocked, suspended or hidden users", () => {
    const ok = make({
      id: "ok",
      name: "Ok K",
      offered: [{ skillId: "public-speaking", level: 3 }],
      wanted: [{ skillId: "python", priority: 3 }],
    });
    const suspended = { ...ok, id: "s", status: "suspended" as const };
    const hidden = { ...ok, id: "h", discoverable: false };
    const blocked = { ...ok, id: "b" };
    const ranked = rankMatches(
      base,
      [ok, suspended, hidden, blocked],
      { ...DEFAULT_WEIGHTS, minScore: 0 },
      ctx,
      { exclude: new Set(["b"]) },
    );
    expect(ranked.map((r) => r.userId)).toEqual(["ok"]);
  });

  it("gives the seeded demo persona strong two-way matches", () => {
    const me = SEED_USERS.find((u) => u.id === ME_ID)!;
    const ranked = rankMatches(me, SEED_USERS, DEFAULT_WEIGHTS, ctx);
    expect(ranked.length).toBeGreaterThan(5);
    expect(ranked[0].direction).toBe("mutual");
    expect(ranked[0].score).toBeGreaterThan(50);
  });
});
