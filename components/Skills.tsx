import { projects } from "@/content/projects";
import { skillsSection } from "@/content/skills";
import { SectionHead } from "./SectionHead";
import { SkillCards } from "./SkillCards";
import { StackMetro } from "./StackMetro";

// Project stops on the map link to their case study. Vinaa has none.
const stops = Object.fromEntries(projects.filter((p) => p.caseStudy).map((p) => [p.name, `/work/${p.slug}`]));

export function Skills() {
  return (
    <section id="skills">
      <div className="w">
        <SectionHead {...skillsSection} />
        <div className="mm rv">
          <StackMetro stops={stops} />
          <SkillCards />
        </div>
      </div>
    </section>
  );
}
