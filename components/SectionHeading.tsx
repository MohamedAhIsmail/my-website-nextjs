import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FadeIn } from "./FadeIn";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  centered?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: SectionHeadingProps) {
  return (
    <FadeIn className={cn("mb-10", centered ? "text-center" : "max-w-160")}>
      <span className={cn("eyebrow", centered && "justify-center")}>
        {eyebrow}
      </span>
      <h2 className="text-h2 font-bold tracking-[-0.02em] leading-[1.1] mt-3.5 mb-0">
        {title}
      </h2>
      <p
        className={cn(
          "text-muted-foreground mt-3 mb-0 text-body-lg max-w-[56ch]",
          centered && "mx-auto",
        )}
      >
        {description}
      </p>
    </FadeIn>
  );
}
