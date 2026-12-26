"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";
import { staggerContainer, viewport } from "@/lib/motion";
import { useCertificatePreview } from "../hooks/useCertificatePreview";
import {
  hasPicture,
  type CertificationItem,
  type PicturedCertification,
} from "../types/certification.types";
import { CertificateDialog } from "./CertificateDialog";
import { CertificatePreview } from "./CertificatePreview";
import { CertificationCard } from "./CertificationCard";

export function Certifications({
  certifications,
}: {
  certifications: CertificationItem[];
}) {
  const { preview, show, keep, hide, hideSoon } = useCertificatePreview();
  const [opened, setOpened] = useState<PicturedCertification | null>(null);

  const open = (item: PicturedCertification) => {
    hide();
    setOpened(item);
  };

  return (
    <section className="section wrap" id="certifications">
      <SectionHeading
        eyebrow="Certifications"
        title="Always learning"
        description="Certificates I've earned along the way."
      />

      <motion.div
        className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))]"
        variants={staggerContainer}
        custom={0.08}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        {certifications.map((item) =>
          hasPicture(item) ? (
            <CertificationCard
              key={item.id}
              item={item}
              onOpen={() => open(item)}
              onEnter={(card, pointerX) => {
                /* Closing the dialog hands focus back to the card. */
                if (!opened) show(item, card, pointerX);
              }}
              onLeave={hideSoon}
            />
          ) : (
            <CertificationCard key={item.id} item={item} />
          ),
        )}
      </motion.div>

      {preview && (
        <CertificatePreview
          key={preview.item.id}
          item={preview.item}
          anchor={preview.anchor}
          onPointerEnter={keep}
          onPointerLeave={hideSoon}
          onClick={() => open(preview.item)}
        />
      )}
      {opened && (
        <CertificateDialog item={opened} onClose={() => setOpened(null)} />
      )}
    </section>
  );
}
