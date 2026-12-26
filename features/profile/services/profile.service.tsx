import { RecordIcon } from "@/components/RecordIcon";
import type { ApiProfile } from "@/lib/api/types";
import type { Profile, SocialItem } from "../types/profile.types";

/* Used until a photo is uploaded in the dashboard. */
const DEFAULT_AVATAR = "/image.jpg";

export const toProfile = (record: ApiProfile): Profile => ({
  name: record.fullName,
  role: record.headline ?? "",
  location: record.location ?? "",
  email: record.email ?? "",
  avatar: record.avatarUrl || DEFAULT_AVATAR,
  about: (record.bio ?? "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean),
});

/** The saved links, plus the profile's email address when it has one. */
export function toSocials({ socials, email }: ApiProfile): SocialItem[] {
  const links = socials.map(({ platform, url, icon }) => ({
    label: platform || new URL(url).hostname.replace(/^www\./, ""),
    href: url,
    icon: <RecordIcon name={icon} fallback="external" />,
  }));
  if (email && !links.some(({ href }) => href.startsWith("mailto:"))) {
    links.push({
      label: "Email",
      href: `mailto:${email}`,
      icon: <RecordIcon name="mail" />,
    });
  }
  return links;
}
