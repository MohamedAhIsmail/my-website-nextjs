export interface Profile {
  name: string;
  role: string;
  location: string;
  email: string;
  about: string[];
}

export interface SocialItem {
  id: string;
  label: string;
  href: string;
  icon: string;
}
