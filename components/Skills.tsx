import { skillsSection } from "@/content/skills";
import { SectionHead } from "./SectionHead";
import { SkillCards } from "./SkillCards";
import { StackMetro } from "./StackMetro";

export function Skills() {
  return (
    <section id="skills">
      <div className="w">
        <SectionHead {...skillsSection} />
        <div className="mm rv">
          <StackMetro />
          <SkillCards />
        </div>
      </div>
    </section>
  );
}
