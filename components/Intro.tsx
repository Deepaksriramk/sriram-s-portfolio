import { intro } from "@/content/intro";
import { introRunScript } from "@/lib/intro";
import { vars } from "@/lib/style";

/**
 * The 8-second trailer from Appendix A: same markup, classes and timings. It is server-rendered
 * so it covers the page from the first paint; a tiny inline script handles the timer and Skip.
 * Rendered on every page but only shown on the home page (see lib/intro.ts).
 */
export function Intro() {
  const { title } = intro;
  return (
    <>
      <div id="intro" role="dialog" aria-modal="true" aria-label={intro.label}>
        {intro.cards.map((c) => (
          <div
            key={c.t}
            className={c.hit ? "cd h" : "cd"}
            style={vars({ "--t": c.t, "--d": c.d })}
            aria-hidden="true"
          >
            {c.text}
            {c.text && c.accent ? " " : null}
            {c.accent && <em>{c.accent}</em>}
          </div>
        ))}
        <div className="cd" style={vars({ "--t": title.t, "--d": title.d })} aria-hidden="true">
          <span className="tt" style={vars({ "--t": title.nameT })}>
            {title.name}
          </span>
          <small style={vars({ "--t": title.roleT })}>{title.role}</small>
        </div>
        <i className="fl" aria-hidden="true" />
        <div className="gr" aria-hidden="true" />
        <div className="vg" aria-hidden="true" />
        <button type="button" id="skip">
          {intro.skip}
        </button>
      </div>
      <script dangerouslySetInnerHTML={{ __html: introRunScript(intro.durationMs) }} />
    </>
  );
}
