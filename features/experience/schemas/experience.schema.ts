import * as yup from "yup";
import type { ExperienceItem, WorkType } from "../types/experience.types";

const WORK_TYPES: WorkType[] = ["Remote", "On-site", "Hybrid"];

export const experienceItemSchema: yup.ObjectSchema<ExperienceItem> =
  yup.object({
    role: yup.string().required(),
    company: yup.string().required(),
    date: yup.string().required(),
    contract: yup.string().required(),
    workType: yup.mixed<WorkType>().oneOf(WORK_TYPES).required(),
    location: yup.string().required(),
    bullets: yup.array(yup.string().required()).required(),
    stack: yup.array(yup.string().required()).required(),
  });

export const experienceSchema = yup.array(experienceItemSchema).required();
