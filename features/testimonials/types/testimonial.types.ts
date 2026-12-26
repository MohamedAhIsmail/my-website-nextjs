export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  /** Job title and company, whichever are filled in. */
  position: string;
  avatar?: string;
  /** Out of five. */
  rating?: number;
}
