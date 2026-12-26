/** The backend's public feed, GET /api/public. Fields left blank in the
    dashboard can be missing, null or an empty string. */

type Blank<T> = T | null | undefined;

export interface ApiTechnology {
  id: string;
  name: string;
  icon?: Blank<string>;
  color?: Blank<string>;
}

export interface ApiProfile {
  fullName: string;
  headline?: Blank<string>;
  bio?: Blank<string>;
  email?: Blank<string>;
  location?: Blank<string>;
  avatarUrl?: Blank<string>;
  stats: { label: string; value: string }[];
  socials: { platform?: Blank<string>; url: string; icon?: Blank<string> }[];
}

export interface ApiSettings {
  siteName?: Blank<string>;
  siteUrl?: Blank<string>;
  metaTitle?: Blank<string>;
  metaDescription?: Blank<string>;
  metaKeywords?: Blank<string[]>;
  ogImageUrl?: Blank<string>;
  twitterHandle?: Blank<string>;
  googleSiteVerification?: Blank<string>;
}

export interface ApiProject {
  id: string;
  title: string;
  description?: Blank<string>;
  technologies: ApiTechnology[];
  category?: Blank<{ id: string; name: string }>;
  coverImageUrl?: Blank<string>;
  liveUrl?: Blank<string>;
  repoUrl?: Blank<string>;
}

export interface ApiExperience {
  id: string;
  company: string;
  role: string;
  employmentType?: Blank<string>;
  location?: Blank<string>;
  isRemote: boolean;
  startDate: string;
  endDate?: Blank<string>;
  isCurrent: boolean;
  description?: Blank<string>;
  highlights: string[];
  technologies: string[];
}

export interface ApiEducation {
  id: string;
  institution: string;
  degree: string;
  startDate: string;
  endDate?: Blank<string>;
  isCurrent: boolean;
  description?: Blank<string>;
  activities: string[];
}

export interface ApiCertification {
  id: string;
  name: string;
  issuer: string;
  description?: Blank<string>;
}

export interface ApiService {
  id: string;
  title: string;
  description?: Blank<string>;
  icon?: Blank<string>;
}

export interface Snapshot {
  profile: ApiProfile;
  settings: ApiSettings | null;
  projects: ApiProject[];
  experience: ApiExperience[];
  education: ApiEducation[];
  techStack: ApiTechnology[];
  certifications: ApiCertification[];
  services: ApiService[];
}
