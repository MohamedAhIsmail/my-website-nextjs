import * as yup from "yup";
import type { ProjectItem } from "../types/project.types";

export const projectSchema: yup.ObjectSchema<ProjectItem> = yup.object({
  name: yup.string().required(),
  glyph: yup.string().required(),
  cat: yup.string().required(),
  badge: yup.string().required(),
  desc: yup.string().required(),
  tags: yup.array(yup.string().required()).required(),
  live: yup.string().required(),
  code: yup.string().required(),
});

export const projectsSchema = yup.array(projectSchema).required();
