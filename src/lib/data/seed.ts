import type { AppNotification, Connection, Report, Thread } from "../types";
import { ME_ID, daysAgo, hoursAgo } from "./users";

const c = (
  id: string,
  fromId: string,
  toId: string,
  status: Connection["status"],
  createdDaysAgo: number,
  note?: string,
): Connection => ({
  id,
  fromId,
  toId,
  status,
  note,
  createdAt: daysAgo(createdDaysAgo),
  respondedAt: status === "pending" ? undefined : daysAgo(Math.max(0, createdDaysAgo - 1)),
});

export const SEED_CONNECTIONS: Connection[] = [
  // Jordan's own network
  c("k1", ME_ID, "u-priya", "accepted", 9, "Your keynote coaching sounds amazing. Happy to swap for agile help!"),
  c("k2", "u-oliver", ME_ID, "accepted", 12, "I'd be delighted to help with financial modelling."),
  c("k3", ME_ID, "u-sam", "accepted", 14),
  c("k4", "u-daniel", ME_ID, "pending", 1, "Would love to swap some Python for your stakeholder-management wisdom!"),
  c("k5", "u-aisha", ME_ID, "pending", 0, "Hi Jordan! I'd really value hearing how you run user interviews."),
  c("k6", ME_ID, "u-tomas", "pending", 2, "Fundraising ↔ product strategy swap?"),
  // Wider pilot activity (feeds admin analytics)
  c("k7", "u-maya", "u-elena", "accepted", 15),
  c("k8", "u-kwame", "u-daniel", "accepted", 11),
  c("k9", "u-hannah", "u-ravi", "accepted", 10),
  c("k10", "u-ethan", "u-elena", "accepted", 6),
  c("k11", "u-mei", "u-marcus", "accepted", 8),
  c("k12", "u-lucas", "u-oliver", "accepted", 9),
  c("k13", "u-isabella", "u-maya", "pending", 3),
  c("k14", "u-noah", "u-daniel", "accepted", 7),
  c("k15", "u-grace", "u-priya", "accepted", 5),
  c("k16", "u-yuki", "u-sam", "declined", 6),
  c("k17", "u-nadia", "u-marcus", "accepted", 4),
  c("k18", "u-amara", "u-kwame", "accepted", 9),
  c("k19", "u-diego", "u-amara", "declined", 6),
  c("k20", "u-diego", "u-mei", "declined", 5),
  c("k21", "u-fatima", "u-sam", "accepted", 4),
  c("k22", "u-liam", "u-sam", "pending", 2),
  c("k23", "u-sofia", "u-lucas", "accepted", 3),
];

const m = (id: string, fromId: string, text: string, h: number) => ({
  id,
  fromId,
  text,
  at: hoursAgo(h),
});

export const SEED_THREADS: Thread[] = [
  {
    id: "t-priya",
    participantIds: [ME_ID, "u-priya"],
    unreadFor: [ME_ID],
    messages: [
      m("p1", ME_ID, "Hi Priya, thanks for connecting! I've got a conference talk in March and I'm honestly terrified 😅", 200),
      m("p2", "u-priya", "Ha, that's completely normal! Send me your outline and we'll find the story in it. In return I'd love to understand how your team runs sprints, because we're trying to go agile and it's chaos.", 196),
      m("p3", ME_ID, "Deal. Shall we do 45 mins each, first half on my talk, second half on agile?", 190),
      m("p4", "u-priya", "Perfect. I've had a look at your outline and the opening is strong. Thursday at 4pm work for a video call?", 3),
    ],
  },
  {
    id: "t-oliver",
    participantIds: [ME_ID, "u-oliver"],
    unreadFor: [],
    messages: [
      m("o1", "u-oliver", "Welcome, Jordan. I gather you'd like to get comfortable with financial models. Where would you like to start?", 280),
      m("o2", ME_ID, "Thank you! Probably unit economics. I need to build a business case for a new product line.", 270),
      m("o3", "u-oliver", "Splendid. Bring a rough spreadsheet and we'll build it together. And perhaps you can show me how these AI assistants actually work…", 260),
    ],
  },
  {
    id: "t-sam",
    participantIds: [ME_ID, "u-sam"],
    unreadFor: [],
    messages: [
      m("s1", "u-sam", "Thanks for the research tips last week, my client loved the interview guide.", 50),
      m("s2", ME_ID, "So glad! Let me know how the retro goes 🙌", 49),
    ],
  },
  {
    id: "t-x1",
    participantIds: ["u-maya", "u-elena"],
    unreadFor: [],
    messages: [m("x1", "u-maya", "Looking forward to our session!", 100)],
  },
];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    userId: ME_ID,
    type: "request",
    text: "Aisha Bello wants to connect: “I'd really value hearing how you run user interviews.”",
    href: "/connections",
    actorId: "u-aisha",
    at: hoursAgo(1),
    read: false,
    emailed: true,
  },
  {
    id: "n2",
    userId: ME_ID,
    type: "message",
    text: "Priya Raman sent you a message",
    href: "/messages/t-priya",
    actorId: "u-priya",
    at: hoursAgo(3),
    read: false,
    emailed: true,
  },
  {
    id: "n3",
    userId: ME_ID,
    type: "request",
    text: "Daniel Kim wants to connect: “Would love to swap some Python for your stakeholder-management wisdom!”",
    href: "/connections",
    actorId: "u-daniel",
    at: hoursAgo(26),
    read: false,
    emailed: true,
  },
  {
    id: "n4",
    userId: ME_ID,
    type: "match",
    text: "New strong match: Maya Okafor can help with Financial modelling, and wants your Product strategy skills",
    href: "/profile/u-maya",
    actorId: "u-maya",
    at: hoursAgo(30),
    read: true,
    emailed: false,
  },
  {
    id: "n5",
    userId: ME_ID,
    type: "accepted",
    text: "Priya Raman accepted your connection request",
    href: "/profile/u-priya",
    actorId: "u-priya",
    at: daysAgo(8),
    read: true,
    emailed: true,
  },
  {
    id: "n6",
    userId: ME_ID,
    type: "system",
    text: "Welcome to the Founding pilot! Complete your profile to improve your matches.",
    href: "/me",
    at: daysAgo(18),
    read: true,
    emailed: true,
  },
];

export const SEED_REPORTS: Report[] = [
  {
    id: "r1",
    reporterId: "u-amara",
    targetId: "u-diego",
    reason: "spam",
    details: "First message was a link to a paid 'growth hacking' course. Not a mentoring conversation.",
    at: daysAgo(5),
    status: "suspended",
  },
  {
    id: "r2",
    reporterId: "u-mei",
    targetId: "u-diego",
    reason: "spam",
    details: "Sent me the same course link twice after I declined.",
    at: daysAgo(4),
    status: "suspended",
  },
  {
    id: "r3",
    reporterId: "u-yuki",
    targetId: "u-lucas",
    reason: "other",
    details: "Asked very quickly to move our chat to WhatsApp. Probably fine, but it felt a bit pushy.",
    at: hoursAgo(20),
    status: "open",
  },
  {
    id: "r4",
    reporterId: "u-nadia",
    targetId: "u-marcus",
    reason: "inappropriate",
    details: "Made a joke about 'women in tech' in our call that made me uncomfortable.",
    at: hoursAgo(6),
    status: "open",
  },
];

/** Weekly pilot metrics shown on the admin dashboard (weeks 1–4 of the pilot). */
export const PILOT_WEEKS = [
  { week: "Wk 1", invited: 40, activated: 22, connections: 9, messages: 31, sessions: 3 },
  { week: "Wk 2", invited: 58, activated: 37, connections: 24, messages: 112, sessions: 11 },
  { week: "Wk 3", invited: 66, activated: 49, connections: 41, messages: 208, sessions: 23 },
  { week: "Wk 4", invited: 72, activated: 58, connections: 57, messages: 296, sessions: 38 },
];
