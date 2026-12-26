import profileData from "@/data/profile.json";
import socialsData from "@/data/socials.json";
import { profileSchema, socialsSchema } from "../schemas/profile.schema";
import type { Profile, SocialItem } from "../types/profile.types";

export const profile: Profile = profileSchema.validateSync(profileData);
export const socials: SocialItem[] = socialsSchema.validateSync(socialsData);
