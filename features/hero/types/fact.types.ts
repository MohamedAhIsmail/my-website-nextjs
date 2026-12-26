import type { IconName } from "@/components/icons";

export interface FactItem {
  label: string;
  value: string;
  /** Small lines under the value, left out on phones. */
  notes?: string[];
  icon: IconName;
}
