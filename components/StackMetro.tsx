"use client";

import { useEffect, useRef, useState } from "react";
import { interchanges, learningLabel, skillLines, skillsSection } from "@/content/skills";
import { afterIntro } from "@/lib/intro";
import { sec, vars } from "@/lib/style";
import { PosterLink } from "./PosterLink";

// Geometry of the approved map (viewBox 0 24 600 450). Lines run left to right and
// converge on the terminus. Line i sits at y = 120 + 100i; the outer lines turn earlier.
const START_X = 90;
const Y = [120, 220, 320, 420];
const TURN_X = [410, 510, 510, 410];
const STATION_X = [140, 210];
const TERMINUS = { x: 560, y: 270 };

const linePath = (i: number) => `M${START_X} ${Y[i]}H${TURN_X[i]}L${TERMINUS.x} ${TERMINUS.y}`;
const lineIndex = (id: string) => skillLines.findIndex((l) => l.id === id);

// The ride: one train per line, all at a steady pace, leaving one after another. Each train
// paints its line, and stations light up at the moment it reaches them.
const RIDE = 4; // seconds from the first stop to the terminus
const departs = (i: number) => 0.2 + 0.4 * i;
/** When the train on line i passes x (on the straight part of the line). */
const passes = (i: number, x: number) => {
  const turn = TURN_X[i] ?? 0;
  const length = turn - START_X + Math.hypot(TERMINUS.x - turn, TERMINUS.y - (Y[i] ?? 0));
  return departs(i) + (RIDE * (x - START_X)) / length;
};
const LAST_LINE = skillLines.length - 1;
// Project stops open after every skill station is lit, once a train has come in on each line.
const stationsLit = passes(LAST_LINE, STATION_X[STATION_X.length - 1] ?? 0);

/**
 * Desktop transit map (shown from 760px). Below that, SkillCards takes over.
 * The trains set off when the map scrolls into view. Hovering or focusing a station highlights
 * the projects that used that skill; project stops with a case study (stops) link to it.
 */
export function StackMetro({ stops }: { stops: Record<string, string> }) {
  const svg = useRef<SVGSVGElement>(null);
  const [ride, setRide] = useState(false);
  const [active, setActive] = useState<string[] | null>(null);
  const clear = () => setActive(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setRide(true);
      },
      { threshold: 0.35 },
    );
    const stop = afterIntro(() => io.observe(el));
    return () => {
      stop();
      io.disconnect();
    };
  }, []);

  // Start the trains together with the CSS timings below.
  useEffect(() => {
    if (!ride) return;
    svg.current
      ?.querySelectorAll<SVGAnimationElement>("animateMotion")
      .forEach((a, i) => a.beginElementAt(departs(i)));
  }, [ride]);

  return (
    <>
      <svg
        ref={svg}
        className={`sv${ride ? " ride" : ""}${active ? " hl" : ""}`}
        viewBox="0 24 600 450"
        role="group"
        aria-label={skillsSection.mapLabel}
      >
        {skillLines.map((l, i) => (
          <g key={l.id} aria-hidden="true">
            <path className="rl" stroke={l.color} d={linePath(i)} />
            <path
              className="ln"
              pathLength={1}
              stroke={l.color}
              style={vars({ "--t": sec(departs(i)), "--ride": sec(RIDE) })}
              d={linePath(i)}
            />
          </g>
        ))}
        {skillLines.map((l, i) => {
          const y = Y[i] ?? 0;
          return (
            <g key={l.id} className="tx pl" style={vars({ "--t": "0s" })} aria-hidden="true">
              <rect x="12" y={y - 11} width="78" height="22" rx="11" fill={l.color} />
              <text x="51" y={y + 4.5}>
                {l.name}
              </text>
            </g>
          );
        })}
        {skillLines.map((l, i) =>
          l.skills.map((s, j) => {
            const y = Y[i] ?? 0;
            const x = STATION_X[j] ?? 0;
            const label = `${s.name}${s.learning ? ` (${learningLabel})` : ""}, ${
              s.usedIn.length
                ? `${skillsSection.usedInLabel} ${s.usedIn.join(", ")}`
                : skillsSection.notUsedYet
            }`;
            const on = active !== null && active === s.usedIn;
            return (
              <g
                key={s.name}
                className={on ? "st on" : "st"}
                style={vars({ "--t": sec(passes(i, x)), "--ride": sec(RIDE), "--lc": l.color })}
                tabIndex={0}
                role="img"
                aria-label={label}
                onMouseEnter={() => setActive(s.usedIn)}
                onMouseLeave={clear}
                onFocus={() => setActive(s.usedIn)}
                onBlur={clear}
              >
                {/* Invisible hit area so the station and its label hover as one target. */}
                <rect x={x - 34} y={y - 14} width="68" height="50" fill="transparent" />
                <circle
                  className="pp s"
                  cx={x}
                  cy={y}
                  r="7"
                  style={s.learning ? { strokeDasharray: "3 3" } : undefined}
                />
                <text className="tx" x={x} y={y + 26}>
                  {s.name}
                  {s.learning && (
                    <tspan className="sm" x={x} dy="14">
                      {learningLabel}
                    </tspan>
                  )}
                </text>
              </g>
            );
          }),
        )}
        {interchanges.map((c) => {
          const lines = c.lines.map(lineIndex);
          const ys = lines.map((i) => Y[i] ?? 0);
          const top = Math.min(...ys);
          const bottom = Math.max(...ys);
          const opens = Math.max(stationsLit + 0.15, ...lines.map((i) => passes(i, c.x)));
          const style = vars({ "--t": sec(opens) });
          const cls = active?.includes(c.project) ? "ic on" : "ic";
          const stop =
            ys.length === 1 ? (
              <>
                <circle className="pp s" cx={c.x} cy={top} r="12" />
                <text className="tx" x={c.x} y={top + 32}>
                  {c.project}
                </text>
              </>
            ) : (
              <>
                <rect
                  className="pp s"
                  x={c.x - 11}
                  y={top - 11}
                  width="22"
                  height={bottom - top + 22}
                  rx="11"
                />
                <text className="tx lbl" transform={`translate(${c.x + 2} ${top - 20}) rotate(-45)`}>
                  {c.project}
                </text>
              </>
            );
          const href = stops[c.project];
          // Vinaa has no case study, so its stop is not a link.
          if (!href)
            return (
              <g key={c.project} className={cls} style={style} aria-hidden="true">
                {stop}
              </g>
            );
          return (
            <PosterLink
              key={c.project}
              href={href}
              className={cls}
              style={style}
              aria-label={`${c.project}: ${skillsSection.openLabel}`}
            >
              {/* Wider invisible hit area around the stop. */}
              <rect x={c.x - 20} y={top - 20} width="40" height={bottom - top + 40} fill="transparent" />
              {stop}
            </PosterLink>
          );
        })}
        <g style={vars({ "--t": sec(departs(LAST_LINE) + RIDE) })} aria-hidden="true">
          <g className="pp">
            <circle className="s" cx={TERMINUS.x} cy={TERMINUS.y} r="18" style={{ strokeWidth: 4 }} />
            <circle cx={TERMINUS.x} cy={TERMINUS.y} r="7" fill="#ff6a3d" />
          </g>
        </g>
        {skillLines.map((l, i) => (
          <circle
            key={l.id}
            className="tr"
            r="6.5"
            style={vars({ "--t": sec(departs(i)) })}
            aria-hidden="true"
          >
            <animateMotion dur={sec(RIDE)} begin="indefinite" repeatCount="indefinite" path={linePath(i)} />
          </circle>
        ))}
      </svg>
      <p className="mo mh">{skillsSection.mapHint}</p>

      {/* Text alternative for screen readers on desktop (the cards below cover mobile). */}
      <div className="sr-only max-[759px]:hidden">
        <ul>
          {skillLines.map((l) => (
            <li key={l.id}>
              {l.name}:{" "}
              {l.skills.map((s) => (s.learning ? `${s.name} (${learningLabel})` : s.name)).join(", ")}
            </li>
          ))}
          {interchanges.map((c) => (
            <li key={c.project}>
              {c.project}: {c.lines.map((id) => skillLines.find((l) => l.id === id)?.name).join(", ")}
            </li>
          ))}
          <li>{skillsSection.terminus}</li>
        </ul>
      </div>
    </>
  );
}
