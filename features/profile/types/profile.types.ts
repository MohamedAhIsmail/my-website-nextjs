import type { ReactNode } from "react";

export interface Profile {
  name: string;
  role: string;
  location: string;
  email: string;
  avatar: string;
  /** One entry per paragraph. */
  about: string[];
}

export interface SocialItem {
  label: string;
  href: string;
  icon: ReactNode;
}
