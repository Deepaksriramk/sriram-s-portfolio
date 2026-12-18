import type { CaseStudy } from "@/content/types";

type Props = {
  architecture: CaseStudy["architecture"];
  label: string;
  connectsLabel: string;
};

/**
 * The flow of a system as boxes joined by arrows: left to right on wide screens, top to
 * bottom on phones. Built in HTML rather than one SVG so the text stays readable at every
 * width and is read in order by screen readers.
 */
export function Architecture({ architecture, label, connectsLabel }: Props) {
  const { flow, connects } = architecture;
  return (
    <figure className="arch rv">
      <figcaption className="sr-only">
        {label}: {flow.map((n) => n.label).join(", then ")}.
      </figcaption>
      <ol className="arch-flow">
        {flow.map((n) => (
          <li key={n.label}>
            <b>{n.label}</b>
            <span>{n.detail}</span>
          </li>
        ))}
      </ol>
      {connects && connects.length > 0 && (
        <div className="arch-also">
          <p className="mo">{connectsLabel}</p>
          <ul>
            {connects.map((n) => (
              <li key={n.label}>
                <b>{n.label}</b>
                <span>{n.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}
