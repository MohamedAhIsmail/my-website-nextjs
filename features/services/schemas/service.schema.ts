import * as yup from "yup";
import { ICON_NAMES } from "@/components/icons";
import type { ServiceItem } from "../types/service.types";

export const serviceSchema: yup.ObjectSchema<ServiceItem> = yup.object({
  icon: yup.string().oneOf(ICON_NAMES).required(),
  title: yup.string().required(),
  desc: yup.string().required(),
  tags: yup.array(yup.string().required()).required(),
});

export const servicesSchema = yup.array(serviceSchema).required();
