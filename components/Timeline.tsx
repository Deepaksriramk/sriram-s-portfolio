import { proofSection, timeline } from "@/content/timeline";
import { SectionHead } from "./SectionHead";

export function Timeline() {
  return (
    <section id="proof">
      <div className="w">
        <SectionHead {...proofSection} />
        <div className="tl">
          {timeline.map((t) => (
            <div key={t.title} className="ti rv">
              <span className="mo">{t.when}</span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
