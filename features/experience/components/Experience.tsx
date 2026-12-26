"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import { MaybeLink } from "@/components/MaybeLink";
import { RecordLogo } from "@/components/RecordLogo";
import { fadeUp, viewport } from "@/lib/motion";
import type { ExperienceItem } from "../types/experience.types";

export function Experience({ experience }: { experience: ExperienceItem[] }) {
  return (
    <section className="section wrap" id="experience">
      <SectionHeading
        eyebrow="Experience"
        title="Where I've worked"
        description="My journey across frontend, backend and full-stack roles."
      />

      <div className="timeline relative max-w-205">
        {experience.map((e, i) => (
          <motion.div
            key={e.id}
            className="relative pl-9.5 pb-9 last:pb-0"
            variants={fadeUp}
            custom={i * 0.12}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
          >
            <span className="tl-dot" />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {e.logo && <RecordLogo src={e.logo} />}
              <h3 className="text-h3 font-[650] tracking-[-0.01em] m-0">
                {e.role}
              </h3>
              <span className="text-primary font-[550]">
                · <MaybeLink href={e.url}>{e.company}</MaybeLink>
              </span>
              <span className="font-mono text-sm text-muted-foreground ml-auto bg-accent px-2.5 py-0.75 rounded-full">
                {e.date}
              </span>
            </div>
            <p className="text-muted-foreground text-sm mt-1 mb-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {e.details.map((detail, j) => (
                <Fragment key={detail}>
                  {j > 0 && <span className="text-border">·</span>}
                  <span>{detail}</span>
                </Fragment>
              ))}
            </p>
            <ul className="tl-bullets mt-3.5 p-0 list-none flex flex-col gap-2">
              {e.bullets.map((b, j) => (
                <li key={j} className="text-muted-foreground text-body">
                  {b}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {e.stack.map((s) => (
                <span
                  key={s}
                  className="font-mono text-[11px] text-muted-foreground border border-border px-2 py-0.5 rounded-md"
                >
                  {s}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
