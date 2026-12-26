import type { ApiProject } from "@/lib/api/types";
import { formatPeriod, toParagraphs } from "@/lib/format";
import type { ProjectItem, ProjectStory } from "../types/project.types";

/** "ShopCore API" gives "SC"; a title without two capitals uses its start. */
function toGlyph(title: string): string {
  const capitals = title.match(/\p{Lu}/gu) ?? [];
  const letters = capitals.length > 1 ? capitals : [...title];
  return letters.slice(0, 2).join("").toUpperCase();
}

/** Whether a project has more to show than what fits on its card. */
export const hasStory = (record: ApiProject): boolean =>
  Boolean(
    record.content || record.highlights?.length || record.galleryUrls?.length,
  );

export const toProject = (record: ApiProject): ProjectItem => ({
  id: record.id,
  name: record.title,
  page: hasStory(record) ? `/projects/${record.slug}` : undefined,
  glyph: toGlyph(record.title),
  cover: record.coverImageUrl || undefined,
  badge: record.category?.name,
  desc: record.description ?? "",
  tags: record.technologies.map(({ name }) => name),
  live: record.liveUrl || undefined,
  code: record.repoUrl || undefined,
});

export function toProjectStory(record: ApiProject): ProjectStory {
  const { client, role, startDate, endDate } = record;
  return {
    ...toProject(record),
    facts: [
      { label: "Client", value: client ?? "" },
      { label: "My role", value: role ?? "" },
      {
        label: "When",
        value: startDate
          ? formatPeriod({ startDate, endDate, isCurrent: false })
          : "",
      },
    ].filter(({ value }) => value),
    paragraphs: toParagraphs(record.content),
    highlights: record.highlights ?? [],
    gallery: record.galleryUrls ?? [],
  };
}
