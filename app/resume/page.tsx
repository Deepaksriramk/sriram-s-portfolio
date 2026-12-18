import type { Metadata } from "next";
import { PrintButton } from "@/components/PrintButton";
import { profile } from "@/content/profile";
import { resume as r } from "@/content/resume";
import { pageMeta } from "@/lib/seo";
import { vars } from "@/lib/style";

export const metadata: Metadata = pageMeta({ title: r.title, description: r.description, path: "/resume" });

export default function ResumePage() {
  return (
    <main id="main" tabIndex={-1} className="rs">
      <div className="w">
        <div className="cta rs-bar no-print ld">
          <a className="bt p" href={profile.resume} download>
            {r.download}
          </a>
          <PrintButton className="bt" label={r.print} />
        </div>

        <article className="rs-paper ld" style={vars({ "--d": ".08s" })}>
          <header className="rs-head">
            <h1>{profile.name}</h1>
            <p className="rs-role">
              {profile.role} · {profile.location}, {profile.country}
            </p>
            <ul className="rs-contact" aria-label={r.contactLabel}>
              {r.contact.map((c) => (
                <li key={c.href}>
                  <a
                    href={c.href}
                    {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                  >
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </header>

          <section className="rs-s" aria-labelledby="rs-summary">
            <h2 id="rs-summary">{r.summaryHeading}</h2>
            <p>{r.summary}</p>
          </section>

          <section className="rs-s" aria-labelledby="rs-exp">
            <h2 id="rs-exp">{r.experienceHeading}</h2>
            {r.experience.map((e) => (
              <div key={e.title} className="rs-item">
                <div className="rs-row">
                  <h3>
                    {e.title} · <span>{e.org}</span>
                  </h3>
                  <span className="rs-when">{e.when}</span>
                </div>
                <p className="rs-sub">{e.where}</p>
                <ul>
                  {e.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="rs-s" aria-labelledby="rs-projects">
            <h2 id="rs-projects">{r.projectsHeading}</h2>
            {r.projects.map((p) => (
              <div key={p.name} className="rs-item">
                <div className="rs-row">
                  <h3>{p.name}</h3>
                  {p.link?.href && (
                    <a className="rs-when" href={p.link.href} target="_blank" rel="noopener">
                      {p.link.label} ↗
                    </a>
                  )}
                </div>
                <p className="rs-sub">{p.stack}</p>
                <ul>
                  {p.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="rs-s" aria-labelledby="rs-skills">
            <h2 id="rs-skills">{r.skillsHeading}</h2>
            <dl className="rs-skills">
              {r.skills.map((s) => (
                <div key={s.area}>
                  <dt>{s.area}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rs-s" aria-labelledby="rs-edu">
            <h2 id="rs-edu">{r.educationHeading}</h2>
            <div className="rs-item">
              <h3>
                {r.education.degree} · <span>{r.education.school}</span>
              </h3>
              <p className="rs-sub">{r.education.detail}</p>
            </div>
          </section>

          <section className="rs-s" aria-labelledby="rs-int">
            <h2 id="rs-int">{r.interestsHeading}</h2>
            <p>{r.interests.join(" · ")}</p>
          </section>
        </article>
      </div>
    </main>
  );
}
