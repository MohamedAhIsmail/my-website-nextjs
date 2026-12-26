import type { Snapshot } from "./api/types";

/* Used for whatever the dashboard's settings page leaves blank. */
const DEFAULT_URL = "https://mohamedelsaka.com";
const DEFAULT_OG_IMAGE = "/og-image.jpg";

/** Site-wide SEO values, from the dashboard's settings. */
export function toSite({ settings, profile }: Snapshot) {
  const url = (settings?.siteUrl || DEFAULT_URL).replace(/\/+$/, "");
  const name = settings?.siteName || profile.fullName;
  return {
    url,
    name,
    title:
      settings?.metaTitle ||
      [profile.fullName, profile.headline].filter(Boolean).join(" — "),
    description: settings?.metaDescription || profile.bio || "",
    keywords: settings?.metaKeywords ?? [],
    ogImage: new URL(settings?.ogImageUrl || DEFAULT_OG_IMAGE, url).href,
    twitterHandle: settings?.twitterHandle || undefined,
    googleVerification: settings?.googleSiteVerification || undefined,
  };
}
