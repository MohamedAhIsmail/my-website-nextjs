import type { MetadataRoute } from "next";
import { getSnapshot } from "@/lib/api/snapshot";
import { hasStory } from "@/features/projects/services/projects.service";
import { toSite } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const snapshot = await getSnapshot();
  const { url } = toSite(snapshot);
  return [
    { url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...snapshot.projects.filter(hasStory).map(({ slug }) => ({
      url: `${url}/projects/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
