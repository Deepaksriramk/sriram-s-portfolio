import { moreProjects, projects, workSection } from "@/content/projects";
import { SectionHead } from "./SectionHead";
import { WorkGrid } from "./WorkGrid";

export function Work() {
  return (
    <section id="work">
      <div className="w">
        <SectionHead {...workSection} />
        <WorkGrid projects={projects} labels={{ cardCta: workSection.cardCta, dialog: workSection.dialog }} />

        {moreProjects.length > 0 && (
          <div className="mt-16">
            <p className="mo rv">{workSection.moreHeading}</p>
            <div className="grid gap-5 md:grid-cols-2">
              {moreProjects.map((m) => (
                <article key={m.name} className="rv rounded-2xl border border-ln bg-cd p-5">
                  <p className="mo">{m.kind}</p>
                  <h3 className="text-[1.5rem]">{m.name}</h3>
                  <p className="m-0 mt-2 text-mute">{m.summary}</p>
                  <div className="tags" style={{ marginTop: "1rem" }}>
                    {m.stack.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
