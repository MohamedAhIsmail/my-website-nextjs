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
  phone?: Blank<string>;
  avatarUrl?: Blank<string>;
  resumeUrl?: Blank<string>;
  isAvailable?: boolean;
  availabilityStatus?: Blank<string>;
  stats: { label: string; value: string }[];
  /** Missing when the backend is older than this field. */
  languages?: Blank<{ name: string; proficiency?: Blank<string> }[]>;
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
  bingSiteVerification?: Blank<string>;
  googleAnalyticsId?: Blank<string>;
  googleTagManagerId?: Blank<string>;
  facebookPixelId?: Blank<string>;
  twitterCardType?: Blank<string>;
  faviconUrl?: Blank<string>;
  themeColor?: Blank<string>;
  footerText?: Blank<string>;
  maintenanceMode?: boolean;
  /** Missing when the backend is older than this field. */
  snowEnabled?: Blank<boolean>;
}

export interface ApiProject {
  id: string;
  slug: string;
  title: string;
  description?: Blank<string>;
  technologies: ApiTechnology[];
  category?: Blank<{ id: string; name: string }>;
  coverImageUrl?: Blank<string>;
  liveUrl?: Blank<string>;
  repoUrl?: Blank<string>;
  galleryUrls?: string[];
  /** The full story, for the project's own page. */
  content?: Blank<string>;
  client?: Blank<string>;
  role?: Blank<string>;
  highlights?: string[];
  isFeatured?: boolean;
  startDate?: Blank<string>;
  endDate?: Blank<string>;
}

export interface ApiExperience {
  id: string;
  company: string;
  role: string;
  employmentType?: Blank<string>;
  location?: Blank<string>;
  /** "On-site", "Hybrid" or "Remote". Older records only have `isRemote`. */
  workMode?: Blank<string>;
  isRemote: boolean;
  startDate: string;
  endDate?: Blank<string>;
  isCurrent: boolean;
  description?: Blank<string>;
  highlights: string[];
  technologies: string[];
  companyLogoUrl?: Blank<string>;
  companyUrl?: Blank<string>;
}

export interface ApiEducation {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: Blank<string>;
  startDate: string;
  endDate?: Blank<string>;
  isCurrent: boolean;
  description?: Blank<string>;
  activities: string[];
  institutionLogoUrl?: Blank<string>;
  institutionUrl?: Blank<string>;
}

export interface ApiSkill {
  id: string;
  name: string;
  category: string;
}

export interface ApiCertification {
  id: string;
  name: string;
  issuer: string;
  description?: Blank<string>;
  issueDate?: Blank<string>;
  /** Blank when it never expires. */
  expiryDate?: Blank<string>;
  credentialUrl?: Blank<string>;
  logoUrl?: Blank<string>;
  /** Picture of the certificate itself. */
  imageUrl?: Blank<string>;
}

export interface ApiService {
  id: string;
  title: string;
  description?: Blank<string>;
  icon?: Blank<string>;
}

export interface ApiTestimonial {
  id: string;
  author: string;
  quote: string;
  role?: Blank<string>;
  company?: Blank<string>;
  avatarUrl?: Blank<string>;
  rating?: Blank<number>;
}

export interface Snapshot {
  profile: ApiProfile;
  settings: ApiSettings | null;
  projects: ApiProject[];
  experience: ApiExperience[];
  education: ApiEducation[];
  skills?: ApiSkill[];
  techStack: ApiTechnology[];
  certifications: ApiCertification[];
  services: ApiService[];
  testimonials: ApiTestimonial[];
}
