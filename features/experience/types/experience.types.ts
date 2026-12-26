export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  logo?: string;
  /** The company's website. */
  url?: string;
  date: string;
  /** Contract, work mode and location, whichever are filled in. */
  details: string[];
  bullets: string[];
  stack: string[];
}
