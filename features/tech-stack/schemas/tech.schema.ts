import * as yup from "yup";
import type { TechItem } from "../types/tech.types";

export const techItemSchema: yup.ObjectSchema<TechItem> = yup.object({
  name: yup.string().required(),
  slug: yup.string().required(),
  group: yup.string().required(),
  url: yup.string().optional(),
  color: yup.string().optional(),
});

export const techSchema = yup.array(techItemSchema).required();
