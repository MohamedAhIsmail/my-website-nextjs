import type { ApiProfile } from "@/lib/api/types";
import type { FactItem } from "../types/fact.types";

/** The cards under the bio: the location, the profile's stats, the languages. */
export function toFacts({ location, stats, languages }: ApiProfile) {
  const facts: FactItem[] = stats.map(({ label, value }) => ({
    label,
    value,
    icon: /experience|year/i.test(label) ? "clock" : "sparkles",
  }));
  if (location) {
    facts.unshift({ label: "Location", value: location, icon: "pin" });
  }
  if (languages?.length) {
    facts.push({
      label: "Languages",
      value: languages.map(({ name }) => name).join(", "),
      icon: "spokenLanguages",
      notes: languages
        .filter(({ proficiency }) => proficiency)
        .map(({ name, proficiency }) => `${name}: ${proficiency}`),
    });
  }
  return facts;
}
