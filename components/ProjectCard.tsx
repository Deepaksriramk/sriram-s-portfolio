import type { Project } from "@/content/types";
import { sec, vars } from "@/lib/style";

type Props = {
  project: Project;
  index: number;
  cta: string;
  storeCta: string;
  onOpen?: (p: Project, card: HTMLElement) => void;
};

export function ProjectCard({ project: p, index, cta, storeCta, onOpen }: Props) {
  const style = index > 0 ? vars({ "--d": sec(index * 0.08) }) : undefined;
  const store = p.caseStudy ? undefined : p.links.playStore;
  const go = p.caseStudy ? cta : store && storeCta;
  const body = (
    <>
      <span className="bd">{p.badge}</span>
      <b>{p.name}</b>
      <small>{p.pitch}</small>
      {go && <span className="go">{go}</span>}
    </>
  );

  // Vinaa never opens a popup and has no case study: its card goes to Google Play instead.
  if (store) {
    return (
      <a className={`pc ${p.poster} rv`} style={style} href={store} target="_blank" rel="noopener">
        {body}
      </a>
    );
  }
  if (!p.caseStudy) {
    return (
      <div className={`pc ${p.poster} rv static`} style={style}>
        {body}
      </div>
    );
  }
  return (
    <button
      type="button"
      className={`pc ${p.poster} rv`}
      style={style}
      aria-haspopup="dialog"
      onClick={(e) => onOpen?.(p, e.currentTarget)}
    >
      {body}
    </button>
  );
}
