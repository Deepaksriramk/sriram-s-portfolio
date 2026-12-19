import { site } from "@/content/site";
import type { SectionCopy } from "@/content/types";

/** Eyebrow, heading and optional lead, as every section in the approved design starts. */
export function SectionHead({ eyebrow, heading, lead }: SectionCopy) {
  return (
    <>
      <p className="mo rv" data-scene={site.sceneLabel}>
        {eyebrow}
      </p>
      <h2 className="rv">{heading}</h2>
      {lead && <p className="lead rv">{lead}</p>}
    </>
  );
}
