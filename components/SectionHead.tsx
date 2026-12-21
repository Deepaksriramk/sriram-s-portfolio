import type { SectionCopy } from "@/content/types";

/** Heading and optional lead at the top of a section. */
export function SectionHead({ heading, lead }: SectionCopy) {
  return (
    <>
      <h2 className="rv">{heading}</h2>
      {lead && <p className="lead rv">{lead}</p>}
    </>
  );
}
