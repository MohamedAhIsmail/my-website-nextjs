import type { ApiProfile } from "@/lib/api/types";
import type { FactItem } from "../types/fact.types";

/** The cards under the bio: the location, then the profile's stats. */
export function toFacts({ location, stats }: ApiProfile): FactItem[] {
  const facts: FactItem[] = stats.map(({ label, value }) => ({
    label,
    value,
    icon: /experience|year/i.test(label) ? "clock" : "sparkles",
  }));
  return location
    ? [{ label: "Location", value: location, icon: "pin" }, ...facts]
    : facts;
}
