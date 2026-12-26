export interface ProjectItem {
  id: string;
  name: string;
  /** Two letters shown when the project has no cover image. */
  glyph: string;
  cover?: string;
  badge?: string;
  desc: string;
  tags: string[];
  live?: string;
  code?: string;
}
