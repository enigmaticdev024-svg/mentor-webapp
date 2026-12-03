import type { MatchResult } from "./matching";
import type { User } from "./types";

/**
 * Conversation prompts: icebreakers built from *why* two people matched,
 * so a new connection never starts from a blank screen.
 */
export function conversationPrompts(
  me: User,
  other: User,
  match: MatchResult | null,
  skillName: (id: string) => string,
  goalLabel: (id: string) => string,
): string[] {
  const first = other.name.split(" ")[0];
  const out: string[] = [];
  const theyTeach = match?.theyTeach[0];
  const youTeach = match?.youTeach[0];

  if (theyTeach && youTeach) {
    out.push(
      `Hi ${first}! Fancy a skills swap? I'd love to learn about ${skillName(theyTeach.skillId).toLowerCase()}, and I'm happy to help with ${skillName(youTeach.skillId).toLowerCase()} in return.`,
    );
  }
  if (theyTeach) {
    out.push(
      `What was the most useful thing you learned when you were getting better at ${skillName(theyTeach.skillId).toLowerCase()}?`,
    );
  }
  if (youTeach) {
    out.push(
      `I saw you're keen to grow in ${skillName(youTeach.skillId).toLowerCase()}. What's the situation you're working on right now?`,
    );
  }
  const goal = match?.sharedGoals[0];
  if (goal) {
    out.push(`We're both aiming to ${goalLabel(goal).toLowerCase()}. What does success look like for you in 6 months?`);
  }
  if (me.industry !== other.industry) {
    out.push(`I'd love to hear how ${other.industry.toLowerCase()} approaches this differently from ${me.industry.toLowerCase()}.`);
  }
  out.push(`Would a 30-minute intro call in the next couple of weeks work for you?`);
  return out.slice(0, 4);
}
