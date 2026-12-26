"use client";

import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import {
  staggerContainer,
  cardItem,
  viewport,
  hoverTransition,
} from "@/lib/motion";
import { Icon } from "@/components/icons";
import type { ServiceItem } from "../types/service.types";

export function Services({ services }: { services: ServiceItem[] }) {
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section className="section wrap" id="services">
      <SectionHeading
        eyebrow="Services"
        title="What I can do for you"
        description="End-to-end engineering, from the database to the pixels — pick a piece or the whole thing."
      />

      <motion.div
        className="grid gap-6.5 grid-cols-[repeat(auto-fit,minmax(250px,1fr))]"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        {services.map((s) => (
          <motion.article
            key={s.title}
            variants={cardItem}
            whileHover={{ y: -3, transition: hoverTransition }}
            className="service-card"
            onMouseMove={onMove}
          >
            <div className="w-11.5 h-11.5 rounded-xl grid place-items-center bg-primary-soft text-primary border border-primary-line mb-4.5 [&_svg]:w-5.75 [&_svg]:h-5.75">
              <Icon name={s.icon} />
            </div>
            <h3 className="text-h3 font-[650] tracking-[-0.01em] mt-0 mb-2">
              {s.title}
            </h3>
            <p className="text-muted-foreground m-0 text-body">{s.desc}</p>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}
