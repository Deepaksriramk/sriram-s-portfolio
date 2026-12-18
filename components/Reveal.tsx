"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { afterIntro } from "@/lib/intro";

/**
 * Adds "in" to every .rv element once 15% of it is visible, exactly like Appendix A.
 * Starts after the intro ends, so the hero entrance plays as the intro fades out.
 * CSS does the animation (and skips it under prefers-reduced-motion).
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    const stop = afterIntro(() => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el)));
    return () => {
      stop();
      io.disconnect();
    };
  }, [pathname]);
  return null;
}
