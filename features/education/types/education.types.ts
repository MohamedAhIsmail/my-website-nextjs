export interface EducationItem {
  id: string;
  /** With the field of study, e.g. "BSc, Computer Science". */
  degree: string;
  school: string;
  logo?: string;
  /** The school's website. */
  url?: string;
  date: string;
  bullets: string[];
}
