import type {
  Availability,
  CareerStage,
  Format,
  Level,
  MatchWeights,
  Priority,
} from "./types";

/** Placeholder product name: change it here and it updates everywhere. */
export const BRAND = {
  name: "Mutua",
  tagline: "Learn from each other. Grow together.",
  description:
    "A multidirectional mentoring network where everyone shares what they know and learns what they need.",
};

/** The "current date" of the demo, so seeded timestamps always look fresh. */
export const DEMO_NOW = new Date();

export const DEFAULT_WEIGHTS: MatchWeights = {
  reciprocity: 60,
  goals: 15,
  format: 10,
  diversity: 10,
  availability: 5,
  requireReciprocal: true,
  minScore: 45,
};

export const LEVEL_LABEL: Record<Level, string> = {
  1: "Working knowledge",
  2: "Proficient",
  3: "Expert",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  1: "Nice to have",
  2: "Important",
  3: "Top priority",
};

export const STAGE_LABEL: Record<CareerStage, string> = {
  student: "Student / graduate",
  early: "Early career",
  mid: "Mid-career",
  senior: "Senior professional",
  executive: "Executive / founder",
  changer: "Career changer",
};

export const FORMAT_LABEL: Record<Format, string> = {
  video: "Video call",
  "in-person": "In person",
  chat: "Messaging",
  async: "Async / review",
};

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  light: "~1 hr / month",
  regular: "2–3 hrs / month",
  committed: "4+ hrs / month",
};

export const INDUSTRIES = [
  "Technology",
  "Financial services",
  "Healthcare",
  "Education",
  "Public sector",
  "Non-profit",
  "Retail & consumer",
  "Energy & climate",
  "Creative & media",
  "Professional services",
  "Manufacturing",
];

export const DEMO_INVITE_CODE = "PILOT-2027";
