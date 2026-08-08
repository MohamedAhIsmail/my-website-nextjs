export type WorkType = "Remote" | "On-site" | "Hybrid";

export interface ExperienceItem {
  role: string;
  company: string;
  date: string;
  contract: string;
  workType: WorkType;
  location: string;
  bullets: string[];
  stack: string[];
}
