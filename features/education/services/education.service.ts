import data from "@/data/education.json";
import { educationSchema } from "../schemas/education.schema";
import type { EducationItem } from "../types/education.types";

export const education: EducationItem[] = educationSchema.validateSync(data);
