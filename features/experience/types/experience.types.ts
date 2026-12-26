export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  date: string;
  /** Contract, remote and location, whichever are filled in. */
  details: string[];
  bullets: string[];
  stack: string[];
}
