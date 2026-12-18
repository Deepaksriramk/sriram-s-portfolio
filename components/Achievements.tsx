import { achievementsSection, certifications, codingProfiles, competitions } from "@/content/achievements";
import type { Achievement } from "@/content/types";
import { SectionHead } from "./SectionHead";

const complete = (a: Achievement) => Boolean(a.title && a.text);

function Card({ a }: { a: Achievement }) {
  const inner = (
    <>
      <p className="mo">{a.kind}</p>
      <h3 className="text-[1.5rem]">{a.title}</h3>
      <p className="m-0 mt-2 text-mute">{a.text}</p>
    </>
  );
  return (
    <div className="rv">
      {a.href ? (
        <a
          href={a.href}
          target="_blank"
          rel="noopener"
          className="block h-full rounded-2xl border border-ln bg-cd p-5 transition-transform duration-200 hover:-translate-y-1"
        >
          {inner}
        </a>
      ) : (
        <article className="h-full rounded-2xl border border-ln bg-cd p-5">{inner}</article>
      )}
    </div>
  );
}

export function Achievements() {
  const comps = competitions.filter(complete);
  const certs = certifications.filter(complete);
  const profiles = codingProfiles.filter((p) => p.href);
  if (!comps.length && !certs.length && !profiles.length) return null;

  return (
    <section id="achievements">
      <div className="w">
        <SectionHead {...achievementsSection} />
        {comps.length > 0 && (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {comps.map((a) => (
              <Card key={a.title} a={a} />
            ))}
          </div>
        )}
        {certs.length > 0 && (
          <div className="mt-14">
            <p className="mo rv">{achievementsSection.certificationsHeading}</p>
            <div className="grid gap-5 md:grid-cols-2">
              {certs.map((a) => (
                <Card key={a.title} a={a} />
              ))}
            </div>
          </div>
        )}
        {profiles.length > 0 && (
          <div className="mt-14">
            <p className="mo rv">{achievementsSection.profilesHeading}</p>
            <div className="grid gap-4 sm:grid-cols-3">
              {profiles.map((p) => (
                <div key={p.label} className="rv">
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener"
                    className="flex items-center gap-4 rounded-2xl border border-ln bg-cd p-4 transition-transform duration-200 hover:-translate-y-1"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-ink font-mono text-[.8rem] font-semibold text-bg"
                    >
                      {p.monogram}
                    </span>
                    <span>
                      <b className="block">{p.label}</b>
                      <span className="font-mono text-[.78rem] text-mute">@{p.handle}</span>
                    </span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
