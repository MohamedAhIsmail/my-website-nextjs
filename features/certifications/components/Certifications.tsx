"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import {
  staggerContainer,
  cardItem,
  viewport,
  hoverTransition,
} from "@/lib/motion";
import { MaybeLink } from "@/components/MaybeLink";
import { RecordLogo } from "@/components/RecordLogo";
import { Icon } from "@/components/icons";
import type { CertificationItem } from "../types/certification.types";

export function Certifications({
  certifications,
}: {
  certifications: CertificationItem[];
}) {
  return (
    <section className="section wrap" id="certifications">
      <SectionHeading
        eyebrow="Certifications"
        title="Always learning"
        description="Certificates I've earned along the way."
      />

      <motion.div
        className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(300px,1fr))]"
        variants={staggerContainer}
        custom={0.08}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        {certifications.map((c) => (
          <motion.div
            key={c.id}
            variants={cardItem}
            whileHover={{ x: 3, transition: hoverTransition }}
            className="flex items-center gap-3.5 border border-border bg-card rounded-xl px-4 py-3.5 transition-[border-color] duration-300 hover:border-primary-line"
          >
            {c.logo ? (
              <RecordLogo src={c.logo} />
            ) : (
              <span className="w-10 h-10 rounded-[10px] grid place-items-center shrink-0 bg-primary-soft text-primary border border-primary-line [&_svg]:w-5 [&_svg]:h-5">
                <Icon name="award" />
              </span>
            )}
            <div>
              <div className="font-semibold text-body">
                <MaybeLink href={c.url}>{c.title}</MaybeLink>
              </div>
              <div className="text-muted-foreground text-sm">{c.subtitle}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
