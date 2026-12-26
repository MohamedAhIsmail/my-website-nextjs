import type { ApiProject } from "@/lib/api/types";
import type { ProjectItem } from "../types/project.types";

/** "ShopCore API" gives "SC"; a title without two capitals uses its start. */
function toGlyph(title: string): string {
  const capitals = title.match(/\p{Lu}/gu) ?? [];
  const letters = capitals.length > 1 ? capitals : [...title];
  return letters.slice(0, 2).join("").toUpperCase();
}

export const toProjects = (records: ApiProject[]): ProjectItem[] =>
  records.map((record) => ({
    id: record.id,
    name: record.title,
    glyph: toGlyph(record.title),
    cover: record.coverImageUrl || undefined,
    badge: record.category?.name,
    desc: record.description ?? "",
    tags: record.technologies.map(({ name }) => name),
    live: record.liveUrl || undefined,
    code: record.repoUrl || undefined,
  }));
