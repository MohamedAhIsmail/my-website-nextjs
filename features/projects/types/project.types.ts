export interface ProjectItem {
  id: string;
  name: string;
  /** The project's own page, when there is more to say than the card does. */
  page?: string;
  /** Two letters shown when the project has no cover image. */
  glyph: string;
  cover?: string;
  badge?: string;
  desc: string;
  tags: string[];
  live?: string;
  code?: string;
}

/** Everything on a project's own page. */
export interface ProjectStory extends ProjectItem {
  /** Client, role and dates, whichever are filled in. */
  facts: { label: string; value: string }[];
  paragraphs: string[];
  highlights: string[];
  gallery: string[];
}
