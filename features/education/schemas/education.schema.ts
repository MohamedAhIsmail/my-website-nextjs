import * as yup from "yup";
import type { EducationItem } from "../types/education.types";

export const educationItemSchema: yup.ObjectSchema<EducationItem> = yup.object({
  degree: yup.string().required(),
  school: yup.string().required(),
  date: yup.string().required(),
  bullets: yup.array(yup.string().required()).required(),
});

export const educationSchema = yup.array(educationItemSchema).required();
