import { FadeIn } from "@/components/FadeIn";
import { SectionHeading } from "@/components/SectionHeading";
import type { SkillGroup } from "../types/skill.types";
import styles from "./Skills.module.css";

/** What the tech stack's logos can't say: one row per category, in words. */
export function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <section className="section wrap" id="skills">
      <SectionHeading
        eyebrow="Skills"
        title="Know-how behind the tools"
        description="The practices, patterns and libraries I work with beyond my main stack."
      />

      <FadeIn className={styles.panel}>
        {groups.map(({ category, icon, skills }) => (
          <div className={styles.row} key={category}>
            <div className="flex items-center gap-3.5 min-w-0">
              <span className={styles.hex}>{icon}</span>
              <h3 className="text-body-lg font-[650] tracking-[-0.01em] leading-snug m-0 min-w-0 wrap-break-word">
                {category}
              </h3>
            </div>
            <ul className={styles.list} role="list">
              {skills.map(({ id, name }) => (
                <li key={id}>{name}</li>
              ))}
            </ul>
          </div>
        ))}
      </FadeIn>
    </section>
  );
}
