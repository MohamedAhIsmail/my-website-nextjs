import type { ApiSkill, ApiTechnology } from "@/lib/api/types";
import type { SkillGroup } from "../types/skill.types";

/** Fewer than this looks unfinished, so the block is left out. */
const MIN_SKILLS = 4;

/** "Next", "Next.js", "NextJS" and "next js" are the same thing. */
const toKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/[\s.-]/g, "")
    .replace(/(?<=.)js$/, "");

/** Skills by category, without the ones the tech stack already shows. */
export function toSkillGroups(
  skills: ApiSkill[] = [],
  techStack: ApiTechnology[],
): SkillGroup[] {
  const inStack = new Set(techStack.map(({ name }) => toKey(name)));
  const shown = skills.filter(({ name }) => !inStack.has(toKey(name)));
  if (shown.length < MIN_SKILLS) return [];

  const groups = new Map<string, SkillGroup>();
  for (const { id, name, category } of shown) {
    const group = groups.get(category) ?? { category, skills: [] };
    group.skills.push({ id, name });
    groups.set(category, group);
  }
  return [...groups.values()];
}
