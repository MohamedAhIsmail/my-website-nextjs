"use client";

import { motion } from "framer-motion";
import { fadeUp, viewport, hoverTransition } from "@/lib/motion";
import { ContactForm } from "./ContactForm";
import type { SocialItem } from "@/features/profile/types/profile.types";

interface ContactProps {
  email: string;
  phone: string;
  socials: SocialItem[];
  /** The backend's address, which messages are sent to. */
  apiUrl: string;
}

export function Contact({ email, phone, socials, apiUrl }: ContactProps) {
  /* The email address is already written out above them. */
  const links = socials.filter((s) => !s.href.startsWith("mailto:"));

  return (
    <section className="section wrap" id="contact">
      <motion.div
        className="contact-card border border-border bg-card rounded-[22px] px-5 py-8 sm:p-10 text-center relative overflow-hidden"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        <span className="eyebrow justify-center">Contact</span>
        <h2 className="text-h1 font-[750] tracking-[-0.03em] mt-3.5 mb-0">
          Let&apos;s build something together
        </h2>
        <p className="text-muted-foreground text-body-lg max-w-[50ch] mx-auto mt-3.5 mb-0">
          Have a project, a role, or just want to say hi? My inbox is always
          open.
        </p>

        <ContactForm apiUrl={apiUrl} />

        {(email || phone) && (
          <p className="flex flex-wrap justify-center gap-x-5 gap-y-1 mt-7 mb-0 text-sm text-muted-foreground relative z-1">
            {email && (
              <a
                href={`mailto:${email}`}
                className="text-inherit no-underline hover:text-primary"
              >
                {email}
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className="text-inherit no-underline hover:text-primary"
              >
                {phone}
              </a>
            )}
          </p>
        )}

        {/* Social icons */}
        <div className="flex justify-center gap-3 mt-4 relative z-1">
          {links.map((s) => (
            <motion.a
              key={s.href}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              whileHover={{ y: -2, transition: hoverTransition }}
              className="w-10 h-10 grid place-items-center rounded-[10px] border border-border bg-card text-muted-foreground transition-[color,border-color,background-color] duration-200 ease-out hover:text-primary hover:border-primary-line hover:bg-primary-soft [&_svg]:w-4.5 [&_svg]:h-4.5"
            >
              {s.icon}
            </motion.a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
