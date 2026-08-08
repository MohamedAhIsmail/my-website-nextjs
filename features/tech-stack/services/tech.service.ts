import data from "@/data/tech.json";
import { techSchema } from "../schemas/tech.schema";
import type { TechItem } from "../types/tech.types";

export const tech: TechItem[] = techSchema.validateSync(data);
