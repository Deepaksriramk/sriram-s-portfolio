"use client";

import { useState } from "react";
import { interchanges, learningLabel, skillLines, skillsSection } from "@/content/skills";
import { sec, vars } from "@/lib/style";

// Geometry of the approved map (viewBox 0 24 600 450). Lines run left to right and
// converge on the terminus. Line i sits at y = 120 + 100i; the outer lines turn earlier.
const Y = [120, 220, 320, 420];
const TURN_X = [410, 510, 510, 410];
const STATION_X = [140, 210];
const TERMINUS = { x: 560, y: 270 };

const linePath = (i: number) => `M90 ${Y[i]}H${TURN_X[i]}L${TERMINUS.x} ${TERMINUS.y}`;
const lineY = (id: string) => Y[skillLines.findIndex((l) => l.id === id)] ?? 0;

/**
 * Desktop transit map (shown from 760px). Below that, SkillCards takes over.
 * Hovering or focusing a station highlights the projects that used that skill.
 */
export function StackMetro() {
  const [active, setActive] = useState<string[] | null>(null);
  const clear = () => setActive(null);
  let station = 0;
  return (
    <>
      <svg
        className={active ? "sv hl" : "sv"}
        viewBox="0 24 600 450"
        role="group"
        aria-label={skillsSection.mapLabel}
      >
        {skillLines.map((l, i) => (
          <path
            key={l.id}
            aria-hidden="true"
            className="ln"
            pathLength={1}
            stroke={l.color}
            style={vars({ "--t": sec(0.2 + 0.3 * i) })}
            d={linePath(i)}
          />
        ))}
        {skillLines.map((l, i) => {
          const y = Y[i] ?? 0;
          return (
            <g key={l.id} className="tx pl" style={vars({ "--t": ".1s" })} aria-hidden="true">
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
            const t = sec(1.2 + 0.2 * station++);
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
                style={vars({ "--t": t })}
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
        {interchanges.map((c, k) => {
          const ys = c.lines.map(lineY);
          const top = Math.min(...ys);
          const bottom = Math.max(...ys);
          const t = vars({ "--t": sec(3 + 0.5 * k) });
          const cls = active?.includes(c.project) ? "ic on" : "ic";
          if (ys.length === 1) {
            return (
              <g key={c.project} className={cls} style={t} aria-hidden="true">
                <circle className="pp s" cx={c.x} cy={top} r="12" />
                <text className="tx" x={c.x} y={top + 32}>
                  {c.project}
                </text>
              </g>
            );
          }
          return (
            <g key={c.project} className={cls} style={t} aria-hidden="true">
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
            </g>
          );
        })}
        <g style={vars({ "--t": "5.5s" })} aria-hidden="true">
          <g className="pp">
            <circle className="s" cx={TERMINUS.x} cy={TERMINUS.y} r="18" style={{ strokeWidth: 4 }} />
            <circle cx={TERMINUS.x} cy={TERMINUS.y} r="7" fill="#ff6a3d" />
          </g>
        </g>
        {skillLines.map((l, i) => (
          <circle key={l.id} className="tr" r="6.5" aria-hidden="true">
            <animateMotion
              dur="5s"
              begin={i > 0 ? `${i}s` : undefined}
              repeatCount="indefinite"
              path={linePath(i)}
            />
          </circle>
        ))}
      </svg>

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
