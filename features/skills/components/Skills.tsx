import { FadeIn } from "@/components/FadeIn";
import type { SkillGroup } from "../types/skill.types";

/** A small block that sits right under the tech stack. */
export function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <section className="section wrap" id="skills">
      <FadeIn className="max-w-175 mx-auto text-center">
        <h2 className="text-h3 font-[650] tracking-[-0.01em] m-0">Skills</h2>
        <div className="flex flex-col gap-5 mt-5">
          {groups.map(({ category, skills }) => (
            <div key={category}>
              <h3 className="text-muted-foreground text-caption font-mono font-normal uppercase tracking-[0.08em] m-0">
                {category}
              </h3>
              <ul className="flex flex-wrap justify-center gap-2 mt-2.5 mb-0 p-0 list-none">
                {skills.map(({ id, name }) => (
                  <li
                    key={id}
                    className="text-sm font-medium border border-border bg-card px-3 py-1 rounded-full"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </FadeIn>
    </section>
  );
}
