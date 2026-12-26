"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import { MaybeLink } from "@/components/MaybeLink";
import { RecordLogo } from "@/components/RecordLogo";
import { fadeUp, viewport } from "@/lib/motion";
import type { EducationItem } from "../types/education.types";

export function Education({ education }: { education: EducationItem[] }) {
  return (
    <section className="section wrap" id="education">
      <SectionHeading
        eyebrow="Education"
        title="Foundations"
        description="Where I built my computer-science and engineering fundamentals."
      />

      <div className="timeline relative max-w-205">
        {education.map((e, i) => (
          <motion.div
            key={e.id}
            className="relative pl-9.5 pb-9 last:pb-0"
            variants={fadeUp}
            custom={i * 0.15}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
          >
            <span className="tl-dot" />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {e.logo && <RecordLogo src={e.logo} />}
              <h3 className="text-h3 font-[650] tracking-[-0.01em] m-0">
                {e.degree}
              </h3>
              <span className="text-primary font-[550]">
                · <MaybeLink href={e.url}>{e.school}</MaybeLink>
              </span>
              <span className="font-mono text-sm text-muted-foreground ml-auto bg-accent px-2.5 py-0.75 rounded-full">
                {e.date}
              </span>
            </div>
            <ul className="tl-bullets mt-3.5 p-0 list-none flex flex-col gap-2">
              {e.bullets.map((b, j) => (
                <li key={j} className="text-muted-foreground text-body">
                  {b}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
