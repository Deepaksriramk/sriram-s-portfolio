import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Architecture } from "@/components/case/Architecture";
import { CaseToc } from "@/components/case/CaseToc";
import { Gallery } from "@/components/case/Gallery";
import { DraftTag, Todo } from "@/components/case/Todo";
import { PosterLink } from "@/components/PosterLink";
import { caseStudies, caseStudyCopy as t, getCaseStudy, metricLabels } from "@/content/case-studies";
import { projects } from "@/content/projects";
import type { CaseStudy, Project } from "@/content/types";
import { DEV } from "@/lib/env";
import { pageMeta } from "@/lib/seo";
import { vars } from "@/lib/style";

type Params = { params: Promise<{ slug: string }> };

// Only the case studies below exist; any other slug (including Vinaa) is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.filter((c) => find(c.slug)).map((c) => ({ slug: c.slug }));
}

function find(slug: string): { project: Project; study: CaseStudy } | null {
  const project = projects.find((p) => p.slug === slug && p.caseStudy);
  const study = getCaseStudy(slug);
  return project && study ? { project, study } : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const found = find(slug);
  if (!found) return {};
  return pageMeta({
    title: found.project.fullName,
    description: found.study.tagline,
    path: `/work/${slug}`,
    type: "article",
    image: { url: `/og/${slug}.png`, alt: `${found.project.fullName}: ${found.study.tagline}` },
  });
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const found = find(slug);
  if (!found) notFound();
  const { project, study } = found;
  const s = t.sections;

  // Previous and next case study, wrapping around.
  const list = projects.filter((p) => find(p.slug));
  const at = list.findIndex((p) => p.slug === slug);
  const prev = list.length > 1 ? list[(at - 1 + list.length) % list.length] : undefined;
  const next = list.length > 1 ? list[(at + 1) % list.length] : undefined;

  const metrics = Object.entries(project.metrics);
  const filled = metrics.filter((m): m is [string, string] => Boolean(m[1]));
  const missing = metrics.filter(([, v]) => !v).map(([k]) => metricLabels[k] ?? k);

  // A section is listed when it has content, or in development so its TODO box shows.
  const show = {
    problem: Boolean(study.problem) || DEV,
    goals: Boolean(study.goals) || DEV,
    solution: Boolean(study.solution) || DEV,
    screenshots: study.screenshots.length > 0 || DEV,
    challenges: Boolean(study.challenges) || DEV,
    results: filled.length > 0 || DEV,
    learned: Boolean(study.learned) || DEV,
  };
  const toc = (
    [
      ["glance", true],
      ["problem", show.problem],
      ["goals", show.goals],
      ["solution", show.solution],
      ["architecture", true],
      ["features", true],
      ["screenshots", show.screenshots],
      ["challenges", show.challenges],
      ["results", show.results],
      ["learned", show.learned],
    ] as const
  )
    .filter(([, on]) => on)
    .map(([id]) => ({ id, label: s[id] }));

  const linkList = [
    project.links.playStore && { label: t.links.playStore, href: project.links.playStore },
    project.links.live && { label: t.links.live, href: project.links.live },
    project.links.github && { label: t.links.github, href: project.links.github },
  ].filter((l): l is { label: string; href: string } => Boolean(l));

  // "At a glance" is on screen when the page opens, so like the header it must not wait for
  // JavaScript (.ld). Everything below it reveals on scroll (.rv).
  const heading = (id: keyof typeof s, draft = false) => (
    <h2 id={`${id}-h`} className={id === "glance" ? "ld" : "rv"}>
      {s[id]}
      <DraftTag show={draft} label={t.draftTag} />
    </h2>
  );
  const isDraft = (id: CaseStudy["drafts"][number]) => study.drafts.includes(id);

  return (
    <main id="main" tabIndex={-1} className="cs">
      <div className="w">
        <PosterLink className="cs-back ld" href="/#work">
          {t.backToWork}
        </PosterLink>

        {/* The poster that was clicked (quick view, or previous / next) grows into this header. */}
        <header className={`cs-hero ${project.poster}`} data-poster={slug}>
          <span className="bd">{study.status}</span>
          <p className="mo">{t.eyebrow}</p>
          <h1>{project.fullName}</h1>
          <p className="cs-tag">{study.tagline}</p>
        </header>

        {linkList.length > 0 && (
          <div className="cta ld" style={vars({ "--d": ".16s" })}>
            {linkList.map((l, i) => (
              <a
                key={l.href}
                className={i === 0 ? "bt p" : "bt"}
                href={l.href}
                target="_blank"
                rel="noopener"
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        )}

        <div className="cs-grid">
          <CaseToc label={t.tocLabel} items={toc} />

          <div className="cs-body">
            <section id="glance" className="cs-s" aria-labelledby="glance-h">
              {heading("glance")}
              <dl className="cs-glance ld">
                <div>
                  <dt>{t.glance.role}</dt>
                  <dd>{study.glance.role}</dd>
                </div>
                {(study.glance.timeline || DEV) && (
                  <div>
                    <dt>{t.glance.timeline}</dt>
                    <dd>{study.glance.timeline ?? <Todo>{t.todo.timeline}</Todo>}</dd>
                  </div>
                )}
                {(study.glance.team || DEV) && (
                  <div>
                    <dt>{t.glance.team}</dt>
                    <dd>{study.glance.team ?? <Todo>{t.todo.team}</Todo>}</dd>
                  </div>
                )}
                <div>
                  <dt>{t.glance.stack}</dt>
                  <dd className="tags">
                    {project.stack.map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </dd>
                </div>
              </dl>
            </section>

            {show.problem && (
              <section id="problem" className="cs-s" aria-labelledby="problem-h">
                {heading("problem", isDraft("problem"))}
                {study.problem ? (
                  study.problem.map((p) => (
                    <p key={p} className="cs-p rv">
                      {p}
                    </p>
                  ))
                ) : (
                  <Todo>{t.todo.problem}</Todo>
                )}
              </section>
            )}

            {show.goals && (
              <section id="goals" className="cs-s" aria-labelledby="goals-h">
                {heading("goals", isDraft("goals"))}
                {study.goals ? (
                  <ul className="cs-list rv">
                    {study.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                ) : (
                  <Todo>{t.todo.goals}</Todo>
                )}
              </section>
            )}

            {show.solution && (
              <section id="solution" className="cs-s" aria-labelledby="solution-h">
                {heading("solution", isDraft("solution"))}
                {study.solution ? (
                  study.solution.map((p) => (
                    <p key={p} className="cs-p rv">
                      {p}
                    </p>
                  ))
                ) : (
                  <Todo>{t.todo.solution}</Todo>
                )}
              </section>
            )}

            <section id="architecture" className="cs-s" aria-labelledby="architecture-h">
              {heading("architecture")}
              <Architecture
                architecture={study.architecture}
                label={t.architectureLabel}
                connectsLabel={t.connectsLabel}
              />
            </section>

            <section id="features" className="cs-s" aria-labelledby="features-h">
              {heading("features")}
              <ul className="cs-features">
                {study.features.map((f, i) => (
                  <li key={f.title} className="rv" style={vars({ "--d": `${(i % 2) * 0.08}s` })}>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </li>
                ))}
              </ul>
            </section>

            {show.screenshots && (
              <section id="screenshots" className="cs-s" aria-labelledby="screenshots-h">
                {heading("screenshots")}
                {study.screenshots.length > 0 ? (
                  <Gallery
                    shots={study.screenshots}
                    labels={{ close: t.gallery.close, prev: t.gallery.prev, next: t.gallery.next }}
                    counter={study.screenshots.map((_, i) =>
                      t.gallery.counter(i + 1, study.screenshots.length),
                    )}
                  />
                ) : (
                  <Todo>{t.todo.screenshots}</Todo>
                )}
              </section>
            )}

            {show.challenges && (
              <section id="challenges" className="cs-s" aria-labelledby="challenges-h">
                {heading("challenges")}
                {study.challenges ? (
                  <div className="cs-chs rv">
                    {study.challenges.map((c) => (
                      <div key={c.challenge} className="cs-ch">
                        <p className="mo">{t.challengeLabel}</p>
                        <p className="cs-p">{c.challenge}</p>
                        <p className="mo">{t.solvedLabel}</p>
                        <p className="cs-p">{c.solution}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Todo>{t.todo.challenges}</Todo>
                )}
              </section>
            )}

            {show.results && (
              <section id="results" className="cs-s" aria-labelledby="results-h">
                {heading("results")}
                {filled.length > 0 && (
                  <dl className="stats cs-stats rv">
                    {filled.map(([k, v]) => (
                      <div key={k}>
                        <dt>{metricLabels[k] ?? k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {missing.length > 0 && (
                  <Todo>
                    {t.todo.results} {missing.join(", ")}.
                  </Todo>
                )}
              </section>
            )}

            {show.learned && (
              <section id="learned" className="cs-s" aria-labelledby="learned-h">
                {heading("learned")}
                {study.learned ? (
                  <ul className="cs-list rv">
                    {study.learned.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                ) : (
                  <Todo>{t.todo.learned}</Todo>
                )}
              </section>
            )}
          </div>
        </div>

        {prev && next && (
          <nav className="cs-pn" aria-label={t.moreLabel}>
            {[
              { p: prev, label: `← ${t.prev}` },
              { p: next, label: `${t.next} →` },
            ].map(({ p, label }) => (
              <div key={label} className="rv">
                <PosterLink className={`pc ${p.poster}`} href={`/work/${p.slug}`} poster={p.poster}>
                  <span className="bd">{p.badge}</span>
                  <b>{p.name}</b>
                  <small>{p.pitch}</small>
                  <span className="go">{label}</span>
                </PosterLink>
              </div>
            ))}
          </nav>
        )}
      </div>
    </main>
  );
}
