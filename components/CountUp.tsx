"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "@/lib/intro";

/**
 * Hero stat number. Renders the final value (for no-JS, SEO and reduced motion), then counts
 * up from 0 over 0.9s the first time 60% of it is visible, as in Appendix A.
 */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.textContent = "0";
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        let start = 0;
        const step = (t: number) => {
          start ||= t;
          const p = Math.min((t - start) / 900, 1);
          el.textContent = String(Math.round(value * p));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    const stop = afterIntro(() => io.observe(el));
    return () => {
      stop();
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = String(value);
    };
  }, [value]);
  return (
    <b ref={ref} data-n={value}>
      {value}
    </b>
  );
}
