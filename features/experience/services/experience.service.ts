import data from "@/data/experience.json";
import { experienceSchema } from "../schemas/experience.schema";
import type { ExperienceItem } from "../types/experience.types";

export const experience: ExperienceItem[] = experienceSchema.validateSync(data);
