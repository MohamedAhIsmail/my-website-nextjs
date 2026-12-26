import type { ApiEducation } from "@/lib/api/types";
import { formatPeriod, toBullets } from "@/lib/format";
import type { EducationItem } from "../types/education.types";

export const toEducation = (records: ApiEducation[]): EducationItem[] =>
  records.map((record) => ({
    id: record.id,
    degree: [record.degree, record.fieldOfStudy].filter(Boolean).join(", "),
    school: record.institution,
    logo: record.institutionLogoUrl || undefined,
    url: record.institutionUrl || undefined,
    date: formatPeriod(record),
    bullets: toBullets(record.description, record.activities),
  }));
