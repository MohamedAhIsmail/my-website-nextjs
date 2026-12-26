import type { ReactNode } from "react";

export interface SkillGroup {
  category: string;
  icon: ReactNode;
  skills: { id: string; name: string }[];
}
