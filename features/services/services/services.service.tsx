import { RecordIcon } from "@/components/RecordIcon";
import type { ApiService } from "@/lib/api/types";
import type { ServiceItem } from "../types/service.types";

export const toServices = (records: ApiService[]): ServiceItem[] =>
  records.map(({ id, title, description, icon }) => ({
    id,
    icon: <RecordIcon name={icon} fallback="layers" />,
    title,
    desc: description ?? "",
  }));
