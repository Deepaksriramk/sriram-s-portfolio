import { about, profile } from "@/content/profile";
import { SectionHead } from "./SectionHead";

export function About() {
  const now = about.now.filter((n) => n.value);
  return (
    <section id="about">
      <div className="w">
        <SectionHead eyebrow={about.eyebrow} heading={about.heading} />
        <div className="mt-6 grid items-start gap-12 min-[900px]:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            {about.bio.map((p) => (
              <p key={p} className="lead rv">
                {p}
              </p>
            ))}
            <div className="cta rv">
              <a className="bt p" href={profile.resume} download>
                {about.resumeCta}
              </a>
            </div>
            <p className="mo rv">{about.toolboxHeading}</p>
            <div className="tags rv" style={{ marginTop: 0 }}>
              {about.toolbox.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>

          <aside className="rv rounded-2xl border border-ln bg-cd p-6">
            <p className="mo">{about.nowHeading}</p>
            {now.map((n) => (
              <div key={n.label} className="sp">
                <span>{n.label}</span>
                <p className="m-0">{n.value}</p>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}
