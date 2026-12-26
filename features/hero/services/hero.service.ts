import data from "@/data/facts.json";
import { factsSchema } from "../schemas/fact.schema";
import type { FactItem } from "../types/fact.types";

export const facts: FactItem[] = factsSchema.validateSync(data);
