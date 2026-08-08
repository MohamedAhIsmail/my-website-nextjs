import data from "@/data/certifications.json";
import { certificationsSchema } from "../schemas/certification.schema";
import type { CertificationItem } from "../types/certification.types";

export const certifications: CertificationItem[] =
  certificationsSchema.validateSync(data);
