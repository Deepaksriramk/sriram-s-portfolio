export type Theme = "light" | "dark";

/** localStorage key, same as the approved design (Appendix A). */
export const THEME_KEY = "th";

/** A saved choice wins; otherwise follow the system setting. */
export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): Theme {
  if (stored === "light" || stored === "dark") return stored;
  return prefersDark ? "dark" : "light";
}

export function toggleTheme(current: string | undefined): Theme {
  return current === "dark" ? "light" : "dark";
}

/**
 * Runs in <head> before first paint so there is no flash of the wrong theme.
 * Same logic as resolveTheme, written as plain ES5 because it is inlined.
 */
export const themeInitScript = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

/** Flips the page theme and remembers it. Browser only (used by the toggle and the palette). */
export function toggleDocumentTheme(): Theme {
  const root = document.documentElement;
  const next = toggleTheme(root.dataset.theme);
  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage can be blocked (private mode); the theme still changes for this visit.
  }
  return next;
}
