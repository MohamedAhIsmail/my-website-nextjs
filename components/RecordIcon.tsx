import type { IconType } from "react-icons";
import { FaAws, FaCodepen, FaJava, FaLinkedin } from "react-icons/fa6";
import * as Brands from "react-icons/si";
import { BRAND_MARKS } from "./brand-marks";
import { GENERIC_ICONS } from "./generic-icons";
import { ICON_NAMES, Icon, type IconName } from "./icons";

const normalise = (name: string) => name.replace(/-/g, "").toLowerCase();

const BY_NAME: Record<string, IconType | undefined> = {};

/* Brands answer to both spellings the dashboard stores: "SiReact", "react". */
const addBrands = (icons: Record<string, IconType>) => {
  for (const [name, icon] of Object.entries(icons)) {
    const key = normalise(name);
    BY_NAME[key] = icon;
    if (name.startsWith("Si")) BY_NAME[key.slice("Si".length)] = icon;
  }
};
addBrands(Brands);
addBrands(BRAND_MARKS);

/* These go last so "mail" stays a plain icon, not a brand. */
for (const icons of Object.values(GENERIC_ICONS)) {
  for (const [name, icon] of Object.entries(icons)) {
    BY_NAME[normalise(name)] = icon;
  }
}

/* Names the dashboard stores that differ from the react-icons export. */
Object.assign(BY_NAME, {
  linkedin: FaLinkedin,
  codepen: FaCodepen,
  faaws: FaAws,
  java: FaJava,
  devto: Brands.SiDevdotto,
  socketio: Brands.SiSocketdotio,
  dailydev: Brands.SiDailydotdev,
  /* Replaced since, but still on older records. */
  facss3alt: Brands.SiCss,
  siopenjdk: FaJava,
  sisharp: BRAND_MARKS.csharp,
});

const isSiteIcon = (name: string): name is IconName =>
  (ICON_NAMES as string[]).includes(name);

interface RecordIconProps {
  /** The name saved in the dashboard, e.g. "github" or "SiReact". */
  name?: string | null;
  /** Drawn when the name is blank or unknown. */
  fallback?: IconName;
}

/**
 * Draws the icon a record names. Rendered on the server and passed to client
 * components as a node, so the icon sets never reach the browser.
 */
export function RecordIcon({ name, fallback }: RecordIconProps) {
  /* The site's own line icons win, to keep one drawing style. */
  if (name && isSiteIcon(name)) return <Icon name={name} />;

  const Found = BY_NAME[normalise(name ?? "")];
  if (Found) return <Found aria-hidden="true" />;
  return fallback ? <Icon name={fallback} /> : null;
}

/** A technology's full-colour brand mark; blank when it has none. */
export function TechIcon({ name }: { name?: string | null }) {
  const Found = BY_NAME[normalise(name ?? "")];
  return Found ? <Found className="tech-ic" aria-hidden="true" /> : null;
}
