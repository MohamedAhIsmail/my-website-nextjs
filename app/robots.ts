import type { MetadataRoute } from "next";
import { getSnapshot } from "@/lib/api/snapshot";
import { toSite } from "@/lib/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { url } = toSite(await getSnapshot());
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${url}/sitemap.xml`,
  };
}
