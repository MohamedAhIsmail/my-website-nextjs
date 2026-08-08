import * as yup from "yup";
import type { FactItem } from "../types/fact.types";

export const factSchema: yup.ObjectSchema<FactItem> = yup.object({
  k: yup.string().required(),
  v: yup.string().required(),
  icon: yup.string().required(),
});

export const factsSchema = yup.array(factSchema).required();
