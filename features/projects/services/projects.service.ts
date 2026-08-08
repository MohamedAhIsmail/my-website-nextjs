import data from "@/data/projects.json";
import { projectsSchema } from "../schemas/project.schema";
import type { ProjectItem } from "../types/project.types";

export const projects: ProjectItem[] = projectsSchema.validateSync(data);
