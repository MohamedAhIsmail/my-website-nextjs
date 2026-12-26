import { Preloader } from "@/components/Preloader";
import { Dock } from "@/components/Dock";
import { Hero } from "@/features/hero/components/Hero";
import { Services } from "@/features/services/components/Services";
import { Hive } from "@/features/tech-stack/components/Hive";
import { Projects } from "@/features/projects/components/Projects";
import { Experience } from "@/features/experience/components/Experience";
import { Education } from "@/features/education/components/Education";
import { Certifications } from "@/features/certifications/components/Certifications";
import { Contact } from "@/features/contact/components/Contact";
import { ScrollTop } from "@/components/ScrollTop";
import { getSnapshot } from "@/lib/api/snapshot";
import {
  toProfile,
  toSocials,
} from "@/features/profile/services/profile.service";
import { toFacts } from "@/features/hero/services/hero.service";
import { toServices } from "@/features/services/services/services.service";
import { toTech } from "@/features/tech-stack/services/tech.service";
import { toProjects } from "@/features/projects/services/projects.service";
import { toExperience } from "@/features/experience/services/experience.service";
import { toEducation } from "@/features/education/services/education.service";
import { toCertifications } from "@/features/certifications/services/certifications.service";

export default async function Home() {
  const snapshot = await getSnapshot();
  const profile = toProfile(snapshot.profile);
  const socials = toSocials(snapshot.profile);

  /* A section with nothing in it is left out, along with its dock button. */
  const sections = [
    { id: "services", count: snapshot.services.length },
    { id: "stack", count: snapshot.techStack.length },
    { id: "projects", count: snapshot.projects.length },
    { id: "experience", count: snapshot.experience.length },
    { id: "education", count: snapshot.education.length },
    { id: "certifications", count: snapshot.certifications.length },
  ];
  const empty = sections.filter(({ count }) => !count).map(({ id }) => id);
  const has = (id: string) => !empty.includes(id);

  return (
    <>
      <div className="bg-dots" aria-hidden="true" />
      <Preloader name={profile.name} role={profile.role} />
      <main>
        <Hero
          profile={profile}
          socials={socials}
          facts={toFacts(snapshot.profile)}
          showWork={has("projects")}
        />
        {has("services") && (
          <Services services={toServices(snapshot.services)} />
        )}
        {has("stack") && <Hive tech={toTech(snapshot.techStack)} />}
        {has("projects") && (
          <Projects projects={toProjects(snapshot.projects)} />
        )}
        {has("experience") && (
          <Experience experience={toExperience(snapshot.experience)} />
        )}
        {has("education") && (
          <Education education={toEducation(snapshot.education)} />
        )}
        {has("certifications") && (
          <Certifications
            certifications={toCertifications(snapshot.certifications)}
          />
        )}
        <Contact email={profile.email} socials={socials} />
      </main>
      <Dock hidden={empty} />
      <ScrollTop />
    </>
  );
}
