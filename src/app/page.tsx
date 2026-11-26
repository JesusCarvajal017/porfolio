import { About } from "@/features/profile/components/About";
import { Contact } from "@/features/contact/components/Contact";
import { Hero } from "@/features/hero/components/Hero";
import { Journey } from "@/features/journey/components/Journey";
import { ProjectCarousel } from "@/features/projects/components/ProjectCarousel";
import { ScrollMotion } from "@/shared/motion/ScrollMotion";
import { SiteHeader } from "@/components/molecules/SiteHeader";

export default function HomePage() {
  return (
    <>
      <div className="site-frame">
        <ScrollMotion />
        <SiteHeader />
        <main>
          <Hero />
          <Journey />
          <ProjectCarousel />
          <About />
        </main>
        <Contact />
      </div>
    </>
  );
}
