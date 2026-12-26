import * as yup from "yup";
import type { Profile, SocialItem } from "../types/profile.types";

export const profileSchema: yup.ObjectSchema<Profile> = yup.object({
  name: yup.string().required(),
  role: yup.string().required(),
  location: yup.string().required(),
  email: yup.string().email().required(),
  about: yup.array(yup.string().required()).required(),
});

export const socialSchema: yup.ObjectSchema<SocialItem> = yup.object({
  id: yup.string().required(),
  label: yup.string().required(),
  href: yup.string().required(),
  icon: yup.string().required(),
});

export const socialsSchema = yup.array(socialSchema).required();
