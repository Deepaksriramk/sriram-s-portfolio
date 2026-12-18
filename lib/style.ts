import type { CSSProperties } from "react";

/** Inline CSS custom properties, e.g. vars({ "--d": ".1s" }) for reveal delays. */
export function vars(v: Record<`--${string}`, string>, extra?: CSSProperties): CSSProperties {
  return { ...extra, ...v } as CSSProperties;
}

/** Seconds as a CSS time, without float noise: sec(0.2 + 0.3 * 3) === "1.1s". */
export function sec(n: number): string {
  return `${Number(n.toFixed(2))}s`;
}
