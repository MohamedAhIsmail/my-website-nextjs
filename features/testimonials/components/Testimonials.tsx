"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import { staggerContainer, cardItem, viewport } from "@/lib/motion";
import type { TestimonialItem } from "../types/testimonial.types";

function Rating({ value }: { value: number }) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5`}
      className="text-primary tracking-[0.15em] text-sm"
    >
      {"★".repeat(value)}
      <span className="text-border">{"★".repeat(5 - value)}</span>
    </span>
  );
}

export function Testimonials({
  testimonials,
}: {
  testimonials: TestimonialItem[];
}) {
  return (
    <section className="section wrap" id="testimonials">
      <SectionHeading
        eyebrow="Testimonials"
        title="What people say"
        description="From clients and teammates I've worked with."
      />

      <motion.div
        className="grid gap-6.5 grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))]"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        {testimonials.map((t) => (
          <motion.figure
            key={t.id}
            variants={cardItem}
            className="m-0 border border-border bg-card rounded-2xl p-6 flex flex-col gap-4 shadow-sm"
          >
            {t.rating && <Rating value={t.rating} />}
            <blockquote className="m-0 text-body text-muted-foreground leading-relaxed flex-1 whitespace-pre-line">
              {t.quote}
            </blockquote>
            <figcaption className="flex items-center gap-3">
              {t.avatar && (
                <Image
                  src={t.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover border border-border"
                />
              )}
              <div>
                <div className="font-semibold text-body">{t.author}</div>
                {t.position && (
                  <div className="text-muted-foreground text-sm">
                    {t.position}
                  </div>
                )}
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </motion.div>
    </section>
  );
}
