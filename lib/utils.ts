import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/* The font sizes named in globals.css. Unlisted, they are taken for colours,
   and "text-muted-foreground" is dropped when both are on one element. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ["h1", "h2", "h3", "body-lg", "body", "caption"] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
