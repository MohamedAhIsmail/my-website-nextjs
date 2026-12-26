import type { ReactNode } from "react";

export interface TechItem {
  id: string;
  name: string;
  icon: ReactNode;
  /** CSS colour, e.g. "#61dafb". */
  color?: string;
}
