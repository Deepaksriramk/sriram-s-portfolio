"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/content/types";
import { canFly, movePoster } from "@/lib/poster";
import { PosterLink } from "./PosterLink";
import { ProjectCard } from "./ProjectCard";

type Labels = {
  cardCta: string;
  detailsCta: string;
  dialog: {
    problem: string;
    role: string;
    stack: string;
    outcome: string;
    close: string;
    fullCaseStudy: string;
    playStore: string;
  };
};

/** The poster under the mouse leans towards it (CSS, .pgrid .pc:hover). */
function tilt(e: PointerEvent<HTMLElement>) {
  const card = (e.target as Element).closest<HTMLElement>(".pc");
  if (!card || e.pointerType !== "mouse") return;
  const { left, top, width, height } = card.getBoundingClientRect();
  card.style.setProperty("--ry", `${(((e.clientX - left) / width - 0.5) * 10).toFixed(1)}deg`);
  card.style.setProperty("--rx", `${((0.5 - (e.clientY - top) / height) * 8).toFixed(1)}deg`);
}

/**
 * Poster grid plus the quick-view dialog from Appendix A. The clicked poster grows into the
 * dialog header, and from there into the case study header, or back to its card on closing.
 */
export function WorkGrid({ projects, labels }: { projects: Project[]; labels: Labels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Project | null>(null);

  // Open after React has rendered the chosen project into the dialog.
  useLayoutEffect(() => {
    const dl = dialog.current;
    if (open && dl && !dl.open) {
      dl.showModal();
      document.body.classList.add("ns");
    }
  }, [open]);

  // Leaving the page (e.g. through the case study link) must not leave the scroll lock on.
  useEffect(() => () => document.body.classList.remove("ns"), []);

  const openCard = (p: Project, clicked: HTMLElement) => {
    card.current = clicked;
    const fly = canFly();
    dialog.current?.classList.remove("closing");
    dialog.current?.classList.toggle("glide", fly);
    // Rendered and open before the next line, so the poster knows where to land.
    flushSync(() => setOpen(p));
    const to = poster.current;
    if (fly && to) movePoster(clicked, p.poster, to);
  };

  // The poster goes back to its card while the pop-up fades.
  const close = () => {
    const dl = dialog.current;
    const from = poster.current;
    if (!dl?.open || dl.classList.contains("closing")) return;
    if (!open || !from || !card.current || !canFly()) {
      dl.close();
      return;
    }
    movePoster(from, open.poster, card.current, false);
    dl.classList.add("closing");
    void Promise.allSettled(dl.getAnimations({ subtree: true }).map((a) => a.finished)).then(() =>
      dl.close(),
    );
  };

  const q = open?.quickView;
  const t = labels.dialog;

  return (
    <>
      <div className="pgrid" onPointerMove={tilt}>
        {projects.map((p, i) => (
          <ProjectCard
            key={p.slug}
            project={p}
            index={i}
            cta={p.caseStudy ? labels.cardCta : labels.detailsCta}
            onOpen={openCard}
          />
        ))}
      </div>

      <dialog
        ref={dialog}
        id="dlg"
        aria-labelledby="dlg-title"
        onClose={() => {
          document.body.classList.remove("ns");
          setOpen(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {open && q && (
          <>
            <div ref={poster} className={`dh ${open.poster}`}>
              <button type="button" className="x" aria-label={t.close} onClick={close}>
                ×
              </button>
              <p className="mo">{q.kicker}</p>
              <h3 id="dlg-title">{open.name}</h3>
            </div>
            <div className="db">
              <div className="sp">
                <span>{t.problem}</span>
                <p>{q.problem}</p>
              </div>
              <div className="sp">
                <span>{t.role}</span>
                <p>{q.role}</p>
              </div>
              <div className="sp">
                <span>{t.stack}</span>
                <p>{q.stack}</p>
              </div>
              <div className="sp">
                <span>{t.outcome}</span>
                <p>
                  {/* "Live on Google Play" opens the app's page there. */}
                  {open.links.playStore ? (
                    <a className="ol" href={open.links.playStore} target="_blank" rel="noopener">
                      {q.outcome} ↗
                    </a>
                  ) : (
                    q.outcome
                  )}
                </p>
              </div>
              <ul>
                {q.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className="cta" style={{ marginBottom: 0 }}>
                {/* The header grows into the case study header while the pop-up fades. Vinaa has
                    no case study, so its button goes to Google Play. */}
                {open.caseStudy ? (
                  <PosterLink
                    className="bt p"
                    href={`/work/${open.slug}`}
                    poster={open.poster}
                    from={poster}
                    onLeave={() => dialog.current?.classList.add("closing")}
                  >
                    {t.fullCaseStudy}
                  </PosterLink>
                ) : (
                  <a className="bt p" href={open.links.playStore} target="_blank" rel="noopener">
                    {t.playStore}
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
