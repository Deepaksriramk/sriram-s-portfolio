"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/types";
import { ProjectCard } from "./ProjectCard";

type Labels = {
  cardCta: string;
  dialog: {
    problem: string;
    role: string;
    stack: string;
    outcome: string;
    close: string;
    fullCaseStudy: string;
  };
};

/** Poster grid plus the quick-view dialog from Appendix A. */
export function WorkGrid({ projects, labels }: { projects: Project[]; labels: Labels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Project | null>(null);

  // Open after React has rendered the chosen project into the dialog.
  useEffect(() => {
    const dl = dialog.current;
    if (open && dl && !dl.open) {
      dl.showModal();
      document.body.classList.add("ns");
    }
  }, [open]);

  // Leaving the page (e.g. through the case study link) must not leave the scroll lock on.
  useEffect(() => () => document.body.classList.remove("ns"), []);

  const q = open?.quickView;
  const t = labels.dialog;

  return (
    <>
      <div className="pgrid">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} cta={labels.cardCta} onOpen={setOpen} />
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
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        {open && q && (
          <>
            <div className={`dh ${open.poster}`}>
              <button
                type="button"
                className="x"
                aria-label={t.close}
                onClick={() => dialog.current?.close()}
              >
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
                <p>{q.outcome}</p>
              </div>
              <ul>
                {q.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className="cta" style={{ marginBottom: 0 }}>
                <Link className="bt p" href={`/work/${open.slug}`} onClick={() => dialog.current?.close()}>
                  {t.fullCaseStudy}
                </Link>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
