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

export default function Home() {
  return (
    <>
      <div className="bg-dots" aria-hidden="true" />
      <Preloader />
      <main>
        <Hero />
        <Services />
        <Hive />
        <Projects />
        <Experience />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Dock />
      <ScrollTop />
    </>
  );
}
