import * as yup from "yup";
import { ICON_NAMES } from "@/components/icons";
import type { FactItem } from "../types/fact.types";

export const factSchema: yup.ObjectSchema<FactItem> = yup.object({
  k: yup.string().required(),
  v: yup.string().required(),
  icon: yup.string().oneOf(ICON_NAMES).required(),
});

export const factsSchema = yup.array(factSchema).required();
