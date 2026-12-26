import type { ApiTestimonial } from "@/lib/api/types";
import type { TestimonialItem } from "../types/testimonial.types";

export const toTestimonials = (records: ApiTestimonial[]): TestimonialItem[] =>
  records.map(({ id, quote, author, role, company, avatarUrl, rating }) => ({
    id,
    quote,
    author,
    position: [role, company].filter(Boolean).join(", "),
    avatar: avatarUrl || undefined,
    rating: rating || undefined,
  }));
