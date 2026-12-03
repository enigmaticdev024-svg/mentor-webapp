import type { Goal, Skill, SkillCategory } from "../types";

/**
 * Configurable skills taxonomy. Admins can add, rename and retire skills
 * (Admin → Taxonomy); retired skills stay on existing profiles but leave
 * the pickers. In production this lives in `skill_categories` / `skills` tables.
 */
export const SEED_CATEGORIES: SkillCategory[] = [
  { id: "lead", name: "Leadership & management" },
  { id: "tech", name: "Technology & data" },
  { id: "prod", name: "Product & design" },
  { id: "biz", name: "Business & finance" },
  { id: "comm", name: "Marketing & communication" },
  { id: "career", name: "Career & personal growth" },
];

const s = (id: string, name: string, categoryId: string): Skill => ({
  id,
  name,
  categoryId,
  active: true,
});

export const SEED_SKILLS: Skill[] = [
  s("people-mgmt", "People management", "lead"),
  s("first-time-mgr", "First-time manager skills", "lead"),
  s("strategy", "Strategic planning", "lead"),
  s("change-mgmt", "Change management", "lead"),
  s("stakeholder", "Stakeholder management", "lead"),
  s("dei", "Inclusive leadership", "lead"),

  s("python", "Python for data analysis", "tech"),
  s("sql", "SQL & databases", "tech"),
  s("ai-tools", "AI tools & prompting", "tech"),
  s("cloud", "Cloud fundamentals", "tech"),
  s("cyber", "Cybersecurity basics", "tech"),
  s("data-viz", "Data visualisation", "tech"),
  s("web-dev", "Web development", "tech"),

  s("product-strategy", "Product strategy", "prod"),
  s("ux-research", "User research", "prod"),
  s("ux-design", "UX / UI design", "prod"),
  s("agile", "Agile delivery", "prod"),
  s("service-design", "Service design", "prod"),

  s("fin-model", "Financial modelling", "biz"),
  s("fundraising", "Fundraising & investors", "biz"),
  s("bizdev", "Sales & business development", "biz"),
  s("pricing", "Pricing & commercial strategy", "biz"),
  s("ops", "Operations & process", "biz"),
  s("esg", "Sustainability / ESG", "biz"),
  s("grant-writing", "Grant writing", "biz"),

  s("public-speaking", "Public speaking", "comm"),
  s("storytelling", "Storytelling & narrative", "comm"),
  s("content", "Content marketing", "comm"),
  s("brand", "Personal brand & LinkedIn", "comm"),
  s("writing", "Business writing", "comm"),

  s("negotiation", "Negotiation", "career"),
  s("career-change", "Navigating a career change", "career"),
  s("interviewing", "Interviewing & CVs", "career"),
  s("networking", "Professional networking", "career"),
  s("wellbeing", "Resilience & wellbeing", "career"),
  s("time-mgmt", "Productivity & focus", "career"),
];

export const GOALS: Goal[] = [
  { id: "leadership", label: "Step into leadership" },
  { id: "switch", label: "Change careers" },
  { id: "promotion", label: "Get promoted" },
  { id: "founder", label: "Start or grow a business" },
  { id: "tech-skills", label: "Build technical skills" },
  { id: "confidence", label: "Build confidence & visibility" },
  { id: "network", label: "Grow my network across sectors" },
  { id: "give-back", label: "Give back & share experience" },
];
