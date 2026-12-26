import { TechIcon } from "@/components/RecordIcon";
import type { ApiTechnology } from "@/lib/api/types";
import type { TechItem } from "../types/tech.types";

export const toTech = (records: ApiTechnology[]): TechItem[] =>
  records.map(({ id, name, icon, color }) => ({
    id,
    name,
    icon: <TechIcon name={icon} />,
    color: color || undefined,
  }));
