import type { IconName } from "@/components/icons";

export interface ServiceItem {
  icon: IconName;
  title: string;
  desc: string;
  tags: string[];
}
