/**
 * Domain model for the prototype.
 * These types mirror the intended PostgreSQL schema (see README → "Path to
 * production"), so the mock store can be swapped for Supabase queries
 * without reshaping the UI.
 */

export type Level = 1 | 2 | 3; // 1 Working knowledge · 2 Proficient · 3 Expert
export type Priority = 1 | 2 | 3; // 1 Nice to have · 2 Important · 3 Top priority

export type CareerStage =
  | "student"
  | "early"
  | "mid"
  | "senior"
  | "executive"
  | "changer";

export type Format = "video" | "in-person" | "chat" | "async";
export type Availability = "light" | "regular" | "committed"; // ~1h · ~2-3h · 4h+ per month

export interface SkillCategory {
  id: string;
  name: string;
}

export interface Skill {
  id: string;
  name: string;
  categoryId: string;
  active: boolean;
}

export interface Goal {
  id: string;
  label: string;
}

export interface OfferedSkill {
  skillId: string;
  level: Level;
}

export interface WantedSkill {
  skillId: string;
  priority: Priority;
}

export type UserStatus = "active" | "invited" | "suspended";
export type Visibility = "members" | "cohort" | "connections";

export interface User {
  id: string;
  name: string;
  pronouns?: string;
  headline: string;
  role: string;
  org: string;
  industry: string;
  location: string;
  careerStage: CareerStage;
  yearsExp: number;
  bio: string;
  hue: number; // avatar colour (no photos in the prototype)
  offered: OfferedSkill[];
  wanted: WantedSkill[];
  goals: string[];
  formats: Format[];
  availability: Availability;
  cohortId: string;
  joinedAt: string; // ISO
  lastActiveAt: string; // ISO
  status: UserStatus;
  discoverable: boolean;
  isAdmin?: boolean;
}

export type ConnectionStatus = "pending" | "accepted" | "declined";

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  status: ConnectionStatus;
  note?: string;
  createdAt: string;
  respondedAt?: string;
}

export interface Message {
  id: string;
  fromId: string;
  text: string;
  at: string;
}

export interface Thread {
  id: string;
  participantIds: [string, string];
  messages: Message[];
  unreadFor: string[]; // user ids with unread messages
}

export type NotificationType =
  | "request"
  | "accepted"
  | "message"
  | "match"
  | "system";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  text: string;
  href: string;
  actorId?: string;
  at: string;
  read: boolean;
  emailed: boolean;
}

export type ReportReason =
  | "spam"
  | "harassment"
  | "inappropriate"
  | "fake"
  | "other";

export type ReportStatus = "open" | "warned" | "suspended" | "dismissed";

export interface Report {
  id: string;
  reporterId: string;
  targetId: string;
  reason: ReportReason;
  details: string;
  at: string;
  status: ReportStatus;
}

export interface Cohort {
  id: string;
  name: string;
  org: string;
  code: string;
  capacity: number;
  status: "active" | "scheduled" | "closed";
  startsAt: string;
}

export interface MatchWeights {
  reciprocity: number;
  goals: number;
  format: number;
  diversity: number;
  availability: number;
  requireReciprocal: boolean;
  minScore: number; // 0-100, hide matches below this
}

export interface PrivacySettings {
  visibility: Visibility;
  discoverable: boolean;
  showOrg: boolean;
  allowMessagesFrom: "connections" | "cohort";
}

export interface EmailPrefs {
  requests: boolean;
  messages: boolean;
  weeklyDigest: boolean;
  matchSuggestions: boolean;
}
