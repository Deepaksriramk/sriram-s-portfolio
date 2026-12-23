export type Theme = "light" | "dark";

/** localStorage key, same as the approved design (Appendix A). */
export const THEME_KEY = "th";

/** Colours of the browser's address bar (mobile) for each theme: the page background. */
export const THEME_COLORS: Record<Theme, string> = { light: "#f7f5f0", dark: "#0d0e14" };

/** How long the colour fade lasts when the theme changes (the CSS uses the same value). */
export const THEME_FADE_MS = 450;

/** A saved choice wins; otherwise dark (the site's default, whatever the system setting). */
export function resolveTheme(stored: string | null | undefined): Theme {
  return stored === "light" ? "light" : "dark";
}

export function toggleTheme(current: string | undefined): Theme {
  return current === "light" ? "dark" : "light";
}

/**
 * Runs in <head> before first paint so there is no flash of the wrong theme.
 * Same logic as resolveTheme, written as plain ES5 because it is inlined.
 * The address-bar colour meta comes later in <head>, so it is synced once the page is parsed.
 */
export const themeInitScript = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}t=t==="light"?"light":"dark";document.documentElement.dataset.theme=t;if(t==="light")document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="${THEME_COLORS.light}"})})()`;

let fadeTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Flips the page theme and remembers it. Browser only (used by the toggle and the palette).
 * Colours fade between the themes: the `theme-fade` class (globals.css) gives every element a
 * colour transition for the change, then is removed so normal transitions come back.
 */
export function toggleDocumentTheme(): Theme {
  const root = document.documentElement;
  const next = toggleTheme(root.dataset.theme);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("theme-fade");
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.remove("theme-fade"), THEME_FADE_MS + 50);
  }
  root.dataset.theme = next;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[next]);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage can be blocked (private mode); the theme still changes for this visit.
  }
  return next;
}
