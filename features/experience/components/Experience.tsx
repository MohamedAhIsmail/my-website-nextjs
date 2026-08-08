"use client";

import { motion } from "framer-motion";
import { FadeIn } from "@/components/FadeIn";
import { PORTFOLIO } from "@/lib/portfolio-data";
import { fadeUp, viewport } from "@/lib/motion";

export function Experience() {
  return (
    <section className="section wrap" id="experience">
      <FadeIn className="mb-10 max-w-160">
        <span className="eyebrow">Experience</span>
        <h2 className="text-h2 font-bold tracking-[-0.02em] leading-[1.1] mt-3.5 mb-0">
          Where I&apos;ve worked
        </h2>
        <p className="text-muted-foreground mt-3 mb-0 text-body-lg max-w-[56ch]">
          My journey across frontend, backend and full-stack roles.
        </p>
      </FadeIn>

      <div className="timeline relative max-w-205">
        {PORTFOLIO.experience.map((e, i) => (
          <motion.div
            key={i}
            className="relative pl-9.5 pb-9 last:pb-0"
            variants={fadeUp}
            custom={i * 0.12}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
          >
            <span className="tl-dot" />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-h3 font-[650] tracking-[-0.01em] m-0">
                {e.role}
              </h3>
              <span className="text-primary font-[550]">· {e.company}</span>
              <span className="font-mono text-sm text-muted-foreground ml-auto bg-accent px-2.5 py-0.75 rounded-full">
                {e.date}
              </span>
            </div>
            <p className="text-muted-foreground text-sm mt-1 mb-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{e.contract}</span>
              <span className="text-border">·</span>
              <span>{e.workType}</span>
              <span className="text-border">·</span>
              <span>{e.location}</span>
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
