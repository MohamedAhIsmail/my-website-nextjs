import factsData from "@/data/facts.json";
import { factsSchema } from "../schemas/fact.schema";
import type { FactItem } from "../types/fact.types";
import { PROFILE, SOCIALS } from "@/lib/portfolio-data";

export const facts: FactItem[] = factsSchema.validateSync(factsData);

/* Cross-cutting data the hero shares with the rest of the site. */
export const profile = PROFILE;
export const socials = SOCIALS;
