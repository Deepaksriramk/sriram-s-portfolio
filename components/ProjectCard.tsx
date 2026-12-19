import type { Project } from "@/content/types";
import { sec, vars } from "@/lib/style";

type Props = {
  project: Project;
  index: number;
  cta: string;
  onOpen?: (p: Project, card: HTMLElement) => void;
};

export function ProjectCard({ project: p, index, cta, onOpen }: Props) {
  const style = index > 0 ? vars({ "--d": sec(index * 0.08) }) : undefined;
  const body = (
    <>
      <span className="bd">{p.badge}</span>
      <b>{p.name}</b>
      <small>{p.pitch}</small>
      {p.caseStudy && <span className="go">{cta}</span>}
    </>
  );

  // Vinaa (and any project without a case study) is a plain card: no popup, no hover lift.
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
