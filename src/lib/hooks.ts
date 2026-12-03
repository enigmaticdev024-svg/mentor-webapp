"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "./store";
import { GOALS } from "./data/taxonomy";
import { rankMatches, scoreMatch, type MatchContext, type MatchResult } from "./matching";
import type { Connection, User } from "./types";

/** True once the persisted store has rehydrated on the client. */
export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Persisted state lives in localStorage, so render only on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
  }, []);
  return ready;
}

export function useMe(): User {
  const meId = useStore((s) => s.meId);
  const users = useStore((s) => s.users);
  return users.find((u) => u.id === meId) ?? users[0];
}

export function useUser(id: string | undefined) {
  const users = useStore((s) => s.users);
  return users.find((u) => u.id === id);
}

export function useMatchContext(): MatchContext {
  const skills = useStore((s) => s.skills);
  return useMemo(
    () => ({
      skills: Object.fromEntries(skills.map((k) => [k.id, k])),
      goalLabels: Object.fromEntries(GOALS.map((g) => [g.id, g.label])),
    }),
    [skills],
  );
}

export function useSkillName() {
  const ctx = useMatchContext();
  return (id: string) => ctx.skills[id]?.name ?? id;
}

/** Ids hidden from discovery for the current user (blocked either way). */
export function useBlockedIds() {
  const meId = useStore((s) => s.meId);
  const blocks = useStore((s) => s.blocks);
  return useMemo(() => {
    const ids = new Set<string>();
    for (const b of blocks) {
      if (b.by === meId) ids.add(b.target);
      if (b.target === meId) ids.add(b.by);
    }
    return ids;
  }, [blocks, meId]);
}

/** Ranked recommendations for the current user, excluding existing relationships. */
export function useMatches(): MatchResult[] {
  const me = useMe();
  const users = useStore((s) => s.users);
  const weights = useStore((s) => s.weights);
  const connections = useStore((s) => s.connections);
  const passes = useStore((s) => s.passes);
  const blocked = useBlockedIds();
  const ctx = useMatchContext();

  return useMemo(() => {
    const exclude = new Set(blocked);
    for (const c of connections) {
      if (c.status === "declined") continue;
      if (c.fromId === me.id) exclude.add(c.toId);
      if (c.toId === me.id) exclude.add(c.fromId);
    }
    for (const p of passes) if (p.by === me.id) exclude.add(p.target);
    return rankMatches(me, users, weights, ctx, { exclude });
  }, [me, users, weights, connections, passes, blocked, ctx]);
}

/** Score any member against the current user, even if not recommended. */
export function useMatchWith(otherId: string | undefined): MatchResult | null {
  const me = useMe();
  const other = useUser(otherId);
  const weights = useStore((s) => s.weights);
  const ctx = useMatchContext();
  return useMemo(
    () => (other && other.id !== me.id ? scoreMatch(me, other, weights, ctx) : null),
    [me, other, weights, ctx],
  );
}

export type Relationship =
  | { kind: "self" }
  | { kind: "none" }
  | { kind: "blocked" }
  | { kind: "outgoing"; connection: Connection }
  | { kind: "incoming"; connection: Connection }
  | { kind: "connected"; connection: Connection };

export function useRelationship(otherId: string | undefined): Relationship {
  const meId = useStore((s) => s.meId);
  const connections = useStore((s) => s.connections);
  const blocked = useBlockedIds();
  if (!otherId) return { kind: "none" };
  if (otherId === meId) return { kind: "self" };
  if (blocked.has(otherId)) return { kind: "blocked" };
  const c = connections.find(
    (c) =>
      c.status !== "declined" &&
      ((c.fromId === meId && c.toId === otherId) || (c.fromId === otherId && c.toId === meId)),
  );
  if (!c) return { kind: "none" };
  if (c.status === "accepted") return { kind: "connected", connection: c };
  return c.fromId === meId ? { kind: "outgoing", connection: c } : { kind: "incoming", connection: c };
}

export function useMyConnections() {
  const meId = useStore((s) => s.meId);
  const connections = useStore((s) => s.connections);
  const blocked = useBlockedIds();
  return useMemo(() => {
    const mine = connections.filter((c) => c.fromId === meId || c.toId === meId);
    const other = (c: Connection) => (c.fromId === meId ? c.toId : c.fromId);
    const visible = mine.filter((c) => !blocked.has(other(c)));
    return {
      accepted: visible.filter((c) => c.status === "accepted"),
      incoming: visible.filter((c) => c.status === "pending" && c.toId === meId),
      outgoing: visible.filter((c) => c.status === "pending" && c.fromId === meId),
      other,
    };
  }, [connections, meId, blocked]);
}

export function useUnreadCounts() {
  const meId = useStore((s) => s.meId);
  const notifications = useStore((s) => s.notifications);
  const threads = useStore((s) => s.threads);
  return {
    notifications: notifications.filter((n) => n.userId === meId && !n.read).length,
    messages: threads.filter((t) => t.unreadFor.includes(meId)).length,
  };
}

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function isWithinDay(iso: string) {
  return Date.now() - new Date(iso).getTime() < 86_400_000;
}
