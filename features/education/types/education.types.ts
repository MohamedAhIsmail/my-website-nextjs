export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  logo?: string;
  /** The school's website. */
  url?: string;
  date: string;
  bullets: string[];
}
