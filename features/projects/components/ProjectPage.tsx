import Image from "next/image";
import Link from "next/link";
import { ProjectLink } from "./ProjectLink";
import type { ProjectStory } from "../types/project.types";

/** Same width as the text column, so images are never fetched too large. */
const IMAGE_SIZES = "(min-width: 820px) 772px, 100vw";

/** A project's own page: what it was, what was done and how it looks. */
export function ProjectPage({ project }: { project: ProjectStory }) {
  return (
    <>
      <div className="bg-dots" aria-hidden="true" />
      <main className="w-full max-w-205 mx-auto px-6 pt-10">
        <Link
          href="/#projects"
          className="text-sm font-medium text-muted-foreground no-underline hover:text-primary"
        >
          ← All projects
        </Link>

        <header className="mt-8">
          {project.badge && <span className="eyebrow">{project.badge}</span>}
          <h1 className="text-h1 font-[750] tracking-[-0.03em] mt-3 mb-0">
            {project.name}
          </h1>
          {project.desc && (
            <p className="text-muted-foreground text-body-lg mt-3 mb-0">
              {project.desc}
            </p>
          )}
          {(project.live || project.code) && (
            <div className="flex gap-4 mt-5">
              {project.live && (
                <ProjectLink
                  href={project.live}
                  icon="external"
                  label="Visit it"
                />
              )}
              {project.code && (
                <ProjectLink href={project.code} icon="github" label="Code" />
              )}
            </div>
          )}
        </header>

        {project.cover && (
          <div className="relative aspect-[16/10] mt-8 rounded-2xl overflow-hidden border border-border bg-card">
            <Image
              src={project.cover}
              alt={project.name}
              fill
              priority
              sizes={IMAGE_SIZES}
              className="object-cover"
            />
          </div>
        )}

        {project.facts.length > 0 && (
          <dl className="grid gap-3 mt-8 mb-0 grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
            {project.facts.map(({ label, value }) => (
              <div
                key={label}
                className="border border-border bg-card rounded-xl p-4"
              >
                <dt className="text-muted-foreground text-caption uppercase tracking-[0.08em]">
                  {label}
                </dt>
                <dd className="font-semibold text-sm mt-1.5 ml-0">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {project.paragraphs.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 text-body-lg leading-relaxed">
            {project.paragraphs.map((paragraph, i) => (
              <p key={i} className="m-0 whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {project.highlights.length > 0 && (
          <section className="mt-9">
            <h2 className="text-h3 font-[650] m-0">Highlights</h2>
            <ul className="tl-bullets mt-3.5 p-0 list-none flex flex-col gap-2">
              {project.highlights.map((highlight, i) => (
                <li key={i} className="text-muted-foreground text-body">
                  {highlight}
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.tags.length > 0 && (
          <section className="mt-9">
            <h2 className="text-h3 font-[650] m-0">Built with</h2>
            <div className="flex flex-wrap gap-1.5 mt-3.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-sm text-muted-foreground bg-accent px-2.5 py-1 rounded-md"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {project.gallery.length > 0 && (
          <section className="mt-9 grid gap-5" aria-label="Gallery">
            {project.gallery.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt={`${project.name}, image ${i + 1}`}
                width={1544}
                height={965}
                sizes={IMAGE_SIZES}
                className="w-full h-auto rounded-2xl border border-border"
              />
            ))}
          </section>
        )}

        <p className="text-center mt-14 mb-0">
          <Link
            href="/#contact"
            className="inline-flex font-semibold text-body px-5 py-2.5 rounded-[10px] no-underline bg-primary text-primary-foreground transition-colors duration-200 hover:bg-primary-strong"
          >
            Want something like this? Get in touch
          </Link>
        </p>
      </main>
    </>
  );
}
