import type { ReactNode } from "react";

export interface Profile {
  name: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  avatar: string;
  /** Address of the CV, when one is uploaded. */
  resume?: string;
  /** The badge text, set only while open to work. */
  availability?: string;
  /** One entry per paragraph. */
  about: string[];
}

export interface SocialItem {
  label: string;
  href: string;
  icon: ReactNode;
}
