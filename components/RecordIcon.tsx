import type { IconType } from "react-icons";
import { FaAws, FaCodepen, FaCss3Alt, FaLinkedin } from "react-icons/fa6";
import * as Brands from "react-icons/si";
import { GENERIC_ICONS } from "./generic-icons";
import { ICON_NAMES, Icon, BrandIcon, type IconName } from "./icons";

const normalise = (name: string) => name.replace(/-/g, "").toLowerCase();

const BY_NAME: Record<string, IconType | undefined> = {};
for (const [key, icon] of Object.entries(Brands)) {
  BY_NAME[normalise(key)] = icon;
  BY_NAME[normalise(key.slice("Si".length))] = icon;
}
/* These go last so "mail" stays a plain icon, not a brand. */
for (const [name, icon] of Object.entries(GENERIC_ICONS)) {
  BY_NAME[normalise(name)] = icon;
}

/* Names the dashboard stores that differ from the react-icons export. */
Object.assign(BY_NAME, {
  linkedin: FaLinkedin,
  codepen: FaCodepen,
  facss3alt: FaCss3Alt,
  faaws: FaAws,
  devto: Brands.SiDevdotto,
  socketio: Brands.SiSocketdotio,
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
  if (name === "x") return <BrandIcon name="xtwitter" />;
  /* The site's own line icons win, to keep one drawing style. */
  if (name && isSiteIcon(name)) return <Icon name={name} />;

  const Found = BY_NAME[normalise(name ?? "")];
  if (Found) return <Found aria-hidden="true" />;
  return fallback ? <Icon name={fallback} /> : null;
}

/** A technology's full-colour brand mark; blank when it has none. */
export function TechIcon({ name }: { name?: string | null }) {
  const key = normalise(name ?? "");
  const Found = BY_NAME[`si${key}`] ?? BY_NAME[key];
  return Found ? <Found className="tech-ic" aria-hidden="true" /> : null;
}
