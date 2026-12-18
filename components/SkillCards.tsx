import { learningLabel, skillLines, skillsSection } from "@/content/skills";
import { vars } from "@/lib/style";

/** Mobile version of the skills map (shown under 760px). */
export function SkillCards() {
  return (
    <div className="lc">
      {skillLines.map((l) => (
        <div key={l.id} style={vars({ "--c": l.color })}>
          <b>{l.name}</b>
          <p>{l.skills.map((s) => (s.learning ? `${s.name} (${learningLabel})` : s.name)).join(", ")}</p>
        </div>
      ))}
      <p className="lead">{skillsSection.mobileSummary}</p>
    </div>
  );
}
