"use client";

/**
 * Mock "backend" for the prototype.
 * Every action here maps 1:1 to a future API / Supabase call (see README).
 * State is persisted in localStorage so the demo feels real across pages.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_WEIGHTS } from "./config";
import { SEED_CATEGORIES, SEED_SKILLS } from "./data/taxonomy";
import { SEED_COHORTS, SEED_USERS, ME_ID } from "./data/users";
import {
  SEED_CONNECTIONS,
  SEED_NOTIFICATIONS,
  SEED_REPORTS,
  SEED_THREADS,
} from "./data/seed";
import type {
  AppNotification,
  Cohort,
  Connection,
  EmailPrefs,
  MatchWeights,
  PrivacySettings,
  Report,
  ReportReason,
  ReportStatus,
  Skill,
  SkillCategory,
  Thread,
  User,
} from "./types";

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;
const now = () => new Date().toISOString();

export const DEFAULT_PRIVACY: PrivacySettings = {
  visibility: "members",
  discoverable: true,
  showOrg: true,
  allowMessagesFrom: "connections",
};

export const DEFAULT_EMAIL: EmailPrefs = {
  requests: true,
  messages: true,
  weeklyDigest: true,
  matchSuggestions: false,
};

export interface Toast {
  id: string;
  title: string;
  body?: string;
  href?: string;
  tone?: "default" | "success" | "danger";
}

export interface Block {
  by: string;
  target: string;
}

interface Data {
  meId: string;
  onboarded: boolean;
  inviteCode: string | null;
  users: User[];
  categories: SkillCategory[];
  skills: Skill[];
  cohorts: Cohort[];
  connections: Connection[];
  threads: Thread[];
  notifications: AppNotification[];
  reports: Report[];
  blocks: Block[];
  passes: Block[];
  weights: MatchWeights;
  privacy: Record<string, PrivacySettings>;
  emailPrefs: Record<string, EmailPrefs>;
  guideOpen: boolean;
}

interface Actions {
  // session / demo
  setMe: (id: string) => void;
  acceptInvite: (code: string) => Cohort | null;
  completeOnboarding: (profile: Omit<User, "id" | "joinedAt" | "lastActiveAt" | "status" | "hue">) => string;
  resetDemo: () => void;
  setGuideOpen: (open: boolean) => void;
  // profile
  updateMe: (patch: Partial<User>) => void;
  // discovery
  connect: (toId: string, note?: string) => void;
  pass: (targetId: string) => void;
  undoPass: (targetId: string) => void;
  // network
  respond: (connectionId: string, accept: boolean) => void;
  withdraw: (connectionId: string) => void;
  removeConnection: (otherId: string) => void;
  // messaging
  openThread: (otherId: string) => string;
  sendMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  // notifications
  markAllRead: () => void;
  markRead: (id: string) => void;
  // safety
  block: (targetId: string) => void;
  unblock: (targetId: string) => void;
  report: (targetId: string, reason: ReportReason, details: string) => void;
  setPrivacy: (patch: Partial<PrivacySettings>) => void;
  setEmailPrefs: (patch: Partial<EmailPrefs>) => void;
  // admin
  setWeights: (patch: Partial<MatchWeights>) => void;
  resolveReport: (id: string, status: ReportStatus) => void;
  setUserStatus: (id: string, status: User["status"]) => void;
  addSkill: (name: string, categoryId: string) => void;
  updateSkill: (id: string, patch: Partial<Skill>) => void;
  addCategory: (name: string) => void;
  addCohort: (c: Omit<Cohort, "id">) => void;
  setCohortStatus: (id: string, status: Cohort["status"]) => void;
  // toasts (not persisted)
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

export type Store = Data & Actions;

const seedData = (): Data => ({
  meId: ME_ID,
  onboarded: true,
  inviteCode: null,
  users: structuredClone(SEED_USERS),
  categories: structuredClone(SEED_CATEGORIES),
  skills: structuredClone(SEED_SKILLS),
  cohorts: structuredClone(SEED_COHORTS),
  connections: structuredClone(SEED_CONNECTIONS),
  threads: structuredClone(SEED_THREADS),
  notifications: structuredClone(SEED_NOTIFICATIONS),
  reports: structuredClone(SEED_REPORTS),
  blocks: [],
  passes: [],
  weights: { ...DEFAULT_WEIGHTS },
  privacy: {},
  emailPrefs: {},
  guideOpen: false,
});

const firstName = (u?: User) => u?.name.split(" ")[0] ?? "Someone";

const REPLIES = [
  (me: string) =>
    `Thanks ${me}! That sounds great. Shall we set up a 30-minute video call next week? I'm free Tuesday or Thursday afternoon.`,
  () => `Love that. I'll bring a couple of real examples so we can work through them together.`,
  () => `Perfect, sending a calendar invite now 🙌`,
  () => `Really useful, thank you. I've written that down!`,
];

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const notify = (n: Omit<AppNotification, "id" | "at" | "read" | "emailed">, toast = true) => {
        const prefs = get().emailPrefs[n.userId] ?? DEFAULT_EMAIL;
        const emailed =
          (n.type === "request" && prefs.requests) ||
          (n.type === "message" && prefs.messages) ||
          (n.type === "accepted" && prefs.requests) ||
          (n.type === "match" && prefs.matchSuggestions);
        set((s) => ({
          notifications: [
            { ...n, id: uid("n"), at: now(), read: false, emailed },
            ...s.notifications,
          ],
        }));
        if (toast && n.userId === get().meId) {
          get().toast({ title: n.text, href: n.href });
        }
      };

      const userById = (id: string) => get().users.find((u) => u.id === id);

      return {
        ...seedData(),
        toasts: [],

        setMe: (id) => set({ meId: id, onboarded: true }),

        acceptInvite: (code) => {
          const cohort = get().cohorts.find(
            (c) => c.code.toLowerCase() === code.trim().toLowerCase() && c.status === "active",
          );
          if (cohort) set({ inviteCode: cohort.code });
          return cohort ?? null;
        },

        completeOnboarding: (profile) => {
          const id = uid("u");
          const cohort = get().cohorts.find((c) => c.code === get().inviteCode);
          const user: User = {
            ...profile,
            id,
            cohortId: cohort?.id ?? "c-founding",
            hue: 262,
            joinedAt: now(),
            lastActiveAt: now(),
            status: "active",
          };
          set((s) => ({ users: [...s.users, user], meId: id, onboarded: true }));
          notify(
            {
              userId: id,
              type: "system",
              text: `Welcome to ${cohort?.name ?? "the pilot"}! Your profile is live and we've found your first matches.`,
              href: "/discover",
            },
            false,
          );
          // Simulate a strong match reaching out shortly after joining.
          setTimeout(() => {
            if (get().meId !== id) return;
            const fromId = "u-maya";
            set((s) => ({
              connections: [
                ...s.connections,
                {
                  id: uid("k"),
                  fromId,
                  toId: id,
                  status: "pending",
                  note: "Welcome to the pilot! Our skills look really complementary. Fancy a swap?",
                  createdAt: now(),
                },
              ],
            }));
            notify({
              userId: id,
              type: "request",
              text: `${userById(fromId)?.name} wants to connect with you`,
              href: "/connections",
              actorId: fromId,
            });
          }, 9000);
          return id;
        },

        resetDemo: () => {
          set({ ...seedData(), toasts: [] });
        },

        setGuideOpen: (open) => set({ guideOpen: open }),

        updateMe: (patch) =>
          set((s) => ({
            users: s.users.map((u) => (u.id === s.meId ? { ...u, ...patch } : u)),
          })),

        connect: (toId, note) => {
          const me = get().meId;
          const existing = get().connections.find(
            (c) =>
              (c.fromId === me && c.toId === toId) || (c.fromId === toId && c.toId === me),
          );
          if (existing) return;
          const id = uid("k");
          set((s) => ({
            connections: [
              ...s.connections,
              { id, fromId: me, toId, status: "pending", note, createdAt: now() },
            ],
          }));
          const other = userById(toId);
          get().toast({
            title: `Request sent to ${other?.name}`,
            body: "We'll let you know when they respond.",
            tone: "success",
          });
          // Simulated response from the other member.
          setTimeout(() => {
            const conn = get().connections.find((c) => c.id === id);
            if (!conn || conn.status !== "pending") return;
            set((s) => ({
              connections: s.connections.map((c) =>
                c.id === id ? { ...c, status: "accepted", respondedAt: now() } : c,
              ),
            }));
            notify({
              userId: me,
              type: "accepted",
              text: `${other?.name} accepted your connection request`,
              href: `/profile/${toId}`,
              actorId: toId,
            });
          }, 4500);
        },

        pass: (targetId) =>
          set((s) => ({ passes: [...s.passes, { by: s.meId, target: targetId }] })),
        undoPass: (targetId) =>
          set((s) => ({
            passes: s.passes.filter((p) => !(p.by === s.meId && p.target === targetId)),
          })),

        respond: (connectionId, accept) => {
          const conn = get().connections.find((c) => c.id === connectionId);
          set((s) => ({
            connections: s.connections.map((c) =>
              c.id === connectionId
                ? { ...c, status: accept ? "accepted" : "declined", respondedAt: now() }
                : c,
            ),
          }));
          if (conn && accept) {
            get().toast({
              title: `You're now connected with ${userById(conn.fromId)?.name}`,
              body: "Say hello. We've suggested some conversation starters.",
              href: `/messages/${get().openThread(conn.fromId)}`,
              tone: "success",
            });
          }
        },

        withdraw: (connectionId) =>
          set((s) => ({ connections: s.connections.filter((c) => c.id !== connectionId) })),

        removeConnection: (otherId) =>
          set((s) => ({
            connections: s.connections.filter(
              (c) =>
                !(
                  (c.fromId === s.meId && c.toId === otherId) ||
                  (c.fromId === otherId && c.toId === s.meId)
                ),
            ),
          })),

        openThread: (otherId) => {
          const me = get().meId;
          const t = get().threads.find(
            (t) => t.participantIds.includes(me) && t.participantIds.includes(otherId),
          );
          if (t) return t.id;
          const id = uid("t");
          set((s) => ({
            threads: [...s.threads, { id, participantIds: [me, otherId], messages: [], unreadFor: [] }],
          }));
          return id;
        },

        sendMessage: (threadId, text) => {
          const me = get().meId;
          set((s) => ({
            threads: s.threads.map((t) =>
              t.id === threadId
                ? { ...t, messages: [...t.messages, { id: uid("m"), fromId: me, text, at: now() }] }
                : t,
            ),
          }));
          const thread = get().threads.find((t) => t.id === threadId);
          const otherId = thread?.participantIds.find((p) => p !== me);
          if (!thread || !otherId) return;
          if (get().blocks.some((b) => b.by === otherId || b.target === otherId)) return;
          // Simulated reply so the demo conversation feels alive.
          const mine = thread.messages.filter((m) => m.fromId === me).length;
          setTimeout(() => {
            const reply = REPLIES[Math.min(mine - 1, REPLIES.length - 1)](firstName(userById(me)));
            set((s) => ({
              threads: s.threads.map((t) =>
                t.id === threadId
                  ? {
                      ...t,
                      messages: [
                        ...t.messages,
                        { id: uid("m"), fromId: otherId, text: reply, at: now() },
                      ],
                      unreadFor: [...new Set([...t.unreadFor, me])],
                    }
                  : t,
              ),
            }));
            notify({
              userId: me,
              type: "message",
              text: `${userById(otherId)?.name} replied`,
              href: `/messages/${threadId}`,
              actorId: otherId,
            });
          }, 2200);
        },

        markThreadRead: (threadId) =>
          set((s) => ({
            threads: s.threads.map((t) =>
              t.id === threadId ? { ...t, unreadFor: t.unreadFor.filter((u) => u !== s.meId) } : t,
            ),
            notifications: s.notifications.map((n) =>
              n.userId === s.meId && n.href === `/messages/${threadId}` ? { ...n, read: true } : n,
            ),
          })),

        markAllRead: () =>
          set((s) => ({
            notifications: s.notifications.map((n) =>
              n.userId === s.meId ? { ...n, read: true } : n,
            ),
          })),
        markRead: (id) =>
          set((s) => ({
            notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          })),

        block: (targetId) => {
          set((s) => ({
            blocks: [...s.blocks, { by: s.meId, target: targetId }],
            connections: s.connections.filter(
              (c) =>
                !(
                  (c.fromId === s.meId && c.toId === targetId) ||
                  (c.fromId === targetId && c.toId === s.meId)
                ),
            ),
          }));
          get().toast({
            title: `${userById(targetId)?.name} has been blocked`,
            body: "They can no longer see your profile or message you.",
          });
        },
        unblock: (targetId) =>
          set((s) => ({
            blocks: s.blocks.filter((b) => !(b.by === s.meId && b.target === targetId)),
          })),

        report: (targetId, reason, details) => {
          set((s) => ({
            reports: [
              { id: uid("r"), reporterId: s.meId, targetId, reason, details, at: now(), status: "open" },
              ...s.reports,
            ],
          }));
          get().toast({
            title: "Report sent to the moderation team",
            body: "Thank you. A pilot admin will review it within 24 hours.",
            tone: "success",
          });
        },

        setPrivacy: (patch) => {
          const me = get().meId;
          const next = { ...(get().privacy[me] ?? DEFAULT_PRIVACY), ...patch };
          set((s) => ({
            privacy: { ...s.privacy, [me]: next },
            users: s.users.map((u) => (u.id === me ? { ...u, discoverable: next.discoverable } : u)),
          }));
        },
        setEmailPrefs: (patch) => {
          const me = get().meId;
          set((s) => ({
            emailPrefs: { ...s.emailPrefs, [me]: { ...(s.emailPrefs[me] ?? DEFAULT_EMAIL), ...patch } },
          }));
        },

        setWeights: (patch) => set((s) => ({ weights: { ...s.weights, ...patch } })),

        resolveReport: (id, status) => {
          const r = get().reports.find((x) => x.id === id);
          set((s) => ({
            reports: s.reports.map((x) => (x.id === id ? { ...x, status } : x)),
            users:
              status === "suspended" && r
                ? s.users.map((u) => (u.id === r.targetId ? { ...u, status: "suspended" } : u))
                : s.users,
          }));
        },

        setUserStatus: (id, status) =>
          set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, status } : u)) })),

        addSkill: (name, categoryId) =>
          set((s) => ({
            skills: [
              ...s.skills,
              { id: uid("sk"), name, categoryId, active: true },
            ],
          })),
        updateSkill: (id, patch) =>
          set((s) => ({ skills: s.skills.map((k) => (k.id === id ? { ...k, ...patch } : k)) })),
        addCategory: (name) =>
          set((s) => ({ categories: [...s.categories, { id: uid("cat"), name }] })),

        addCohort: (c) => set((s) => ({ cohorts: [...s.cohorts, { ...c, id: uid("c") }] })),
        setCohortStatus: (id, status) =>
          set((s) => ({ cohorts: s.cohorts.map((c) => (c.id === id ? { ...c, status } : c)) })),

        toast: (t) => {
          const id = uid("toast");
          set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
          setTimeout(() => get().dismissToast(id), 4500);
        },
        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      };
    },
    {
      name: "mutua-demo-v1",
      version: 1,
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { toasts, guideOpen, ...rest } = s;
        return rest;
      },
    },
  ),
);
