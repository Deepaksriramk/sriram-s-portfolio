import { About } from "@/components/About";
import { Achievements } from "@/components/Achievements";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Skills } from "@/components/Skills";
import { Testimonials } from "@/components/Testimonials";
import { Timeline } from "@/components/Timeline";
import { Work } from "@/components/Work";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ description: site.description, path: "/", type: "profile" });

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <PersonJsonLd />
      <Hero />
      <Work />
      <Skills />
      <About />
      <Timeline />
      <Achievements />
      <Testimonials />
      <Services />
      <Contact />
    </main>
  );
}
