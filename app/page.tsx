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
import { profile, socials } from "@/features/profile/services/profile.service";
import { facts } from "@/features/hero/services/hero.service";
import { services } from "@/features/services/services/services.service";
import { tech } from "@/features/tech-stack/services/tech.service";
import { projects } from "@/features/projects/services/projects.service";
import { experience } from "@/features/experience/services/experience.service";
import { education } from "@/features/education/services/education.service";
import { certifications } from "@/features/certifications/services/certifications.service";

export default function Home() {
  return (
    <>
      <div className="bg-dots" aria-hidden="true" />
      <Preloader />
      <main>
        <Hero profile={profile} socials={socials} facts={facts} />
        <Services services={services} />
        <Hive tech={tech} />
        <Projects projects={projects} />
        <Experience experience={experience} />
        <Education education={education} />
        <Certifications certifications={certifications} />
        <Contact email={profile.email} socials={socials} />
      </main>
      <Dock />
      <ScrollTop />
    </>
  );
}
