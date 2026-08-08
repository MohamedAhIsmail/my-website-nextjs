import data from "@/data/experience.json";
import { experienceSchema } from "../schemas/experience.schema";
import type { ExperienceItem } from "../types/experience";

export const experience: ExperienceItem[] = experienceSchema.validateSync(data);
