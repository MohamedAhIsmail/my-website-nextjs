import data from "@/data/tech.json";
import { techSchema } from "../schemas/tech.schema";
import type { TechItem } from "../types/tech.types";

export const tech: TechItem[] = techSchema.validateSync(data);

export function getIconUrl(item: TechItem): string {
  if (item.url) return item.url;
  const color = item.color ?? "888888";
  return `https://cdn.simpleicons.org/${item.slug}/${color}`;
}
