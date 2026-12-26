import * as yup from "yup";
import type { CertificationItem } from "../types/certification.types";

export const certificationSchema: yup.ObjectSchema<CertificationItem> =
  yup.object({
    t: yup.string().required(),
    s: yup.string().required(),
  });

export const certificationsSchema = yup.array(certificationSchema).required();
