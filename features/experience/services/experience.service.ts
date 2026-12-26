import type { ApiExperience } from "@/lib/api/types";
import { formatMonthPeriod, toBullets } from "@/lib/format";
import type { ExperienceItem } from "../types/experience.types";

export const toExperience = (records: ApiExperience[]): ExperienceItem[] =>
  records.map((record) => ({
    id: record.id,
    role: record.role,
    company: record.company,
    logo: record.companyLogoUrl || undefined,
    url: record.companyUrl || undefined,
    date: formatMonthPeriod(record),
    details: [
      record.employmentType,
      record.workMode || (record.isRemote ? "Remote" : null),
      record.location,
    ].filter((detail): detail is string => Boolean(detail)),
    bullets: toBullets(record.description, record.highlights),
    stack: record.technologies,
  }));
