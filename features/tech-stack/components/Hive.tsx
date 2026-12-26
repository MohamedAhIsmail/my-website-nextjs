"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import { TECH_ICONS } from "./tech-icons";
import { useIsMobile } from "../hooks/useIsMobile";
import type { TechItem } from "../types/tech.types";

function Hex({ tech, delay }: { tech: TechItem; delay: number }) {
  const TechIcon = TECH_ICONS[tech.slug];

  return (
    <motion.div
      className="hex"
      title={tech.name}
      initial={{ opacity: 0, scale: 0.35, y: 18 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0 }}
      transition={{
        type: "spring",
        stiffness: 280,
        damping: 24,
        delay: delay / 1000,
      }}
    >
      <div className="hex-inner">
        {TechIcon && (
          <TechIcon
            className="tech-ic"
            aria-hidden="true"
            style={
              tech.color
                ? ({ "--tech-color": `#${tech.color}` } as CSSProperties)
                : undefined
            }
          />
        )}
        <span className="tech-label">{tech.name}</span>
      </div>
    </motion.div>
  );
}

/* Row lengths of the honeycomb, top to bottom. */
const DESKTOP_ROWS = [5, 6, 5, 5];
const MOBILE_ROWS = [3, 4, 3, 4, 3, 4];

/* Splits items into rows of the given lengths, repeating the pattern when there
   are more items than it covers, so no technology is ever dropped. */
function toRows<T>(items: T[], pattern: number[]): T[][] {
  const rows: T[][] = [];
  for (let start = 0; start < items.length;) {
    const size = pattern[rows.length % pattern.length];
    rows.push(items.slice(start, start + size));
    start += size;
  }
  return rows;
}

export function Hive({ tech }: { tech: TechItem[] }) {
  const isMobile = useIsMobile();
  const rows = toRows(tech, isMobile ? MOBILE_ROWS : DESKTOP_ROWS);

  return (
    <section className="section wrap" id="stack">
      <SectionHeading
        eyebrow="Tech stack"
        title="Tools I build with"
        description="A focused, battle-tested stack for shipping full-stack products fast."
        centered
      />

      <div className="flex justify-center">
        <div className="hive">
          {rows.map((row, ri) => (
            <div
              className={"hive-row" + (ri % 2 === 0 ? " indent" : "")}
              key={ri}
            >
              {row.map((t, ci) => {
                const center = (row.length - 1) / 2;
                const dist = Math.abs(ci - center);
                const delay = Math.round(ri * 70 + dist * 50);
                return <Hex key={t.name} tech={t} delay={delay} />;
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
