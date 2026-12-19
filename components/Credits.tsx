"use client";

import { useEffect, useRef, useState } from "react";
import { afterIntro } from "@/lib/intro";

type Props = {
  credits: { role: string; values: readonly string[] }[];
  labels: { pause: string; play: string; replay: string };
};

/**
 * End credits. They roll once, when they scroll into view, and come to rest on the last card.
 * The button pauses, resumes and replays them. Under reduced motion (or without JavaScript) the
 * whole list is simply shown.
 */
export function Credits({ credits, labels }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "ended">("idle");
  const [take, setTake] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setState("playing");
      },
      { threshold: 0.4 },
    );
    const stop = afterIntro(() => io.observe(el));
    return () => {
      stop();
      io.disconnect();
    };
  }, []);

  const onClick = () => {
    if (state === "ended") setTake((n) => n + 1); // a new key restarts the CSS animation
    setState(state === "playing" ? "paused" : "playing");
  };

  return (
    <>
      <div ref={box} className="cr" data-state={state}>
        <dl key={take} onAnimationEnd={() => setState("ended")}>
          {credits.map((c) => (
            <div key={c.role}>
              <dt>{c.role}</dt>
              {c.values.map((v) => (
                <dd key={v}>{v}</dd>
              ))}
            </div>
          ))}
        </dl>
      </div>
      <button type="button" className="cr-btn" onClick={onClick}>
        {state === "ended" ? labels.replay : state === "paused" ? labels.play : labels.pause}
      </button>
    </>
  );
}
