import type { MetadataRoute } from "next";
import { getSnapshot } from "@/lib/api/snapshot";
import { toSite } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { url } = toSite(await getSnapshot());
  return [
    { url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
  ];
}
