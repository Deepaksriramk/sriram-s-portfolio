export type Theme = "light" | "dark";

/** localStorage key, same as the approved design (Appendix A). */
export const THEME_KEY = "th";

/** Colours of the browser's address bar (mobile) for each theme: the page background. */
export const THEME_COLORS: Record<Theme, string> = { light: "#f7f5f0", dark: "#0d0e14" };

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

/**
 * Flips the page theme and remembers it. Browser only (used by the toggle and the palette).
 *
 * The change is one cross-fade of the whole page (View Transitions API): the browser snapshots
 * the old page and fades it into the new one on the GPU, so it stays smooth on phones. An
 * earlier version gave every element a colour transition instead, which stuttered on mobile.
 * Browsers without the API, and visitors who prefer reduced motion, get an instant switch.
 */
export function toggleDocumentTheme(): Theme {
  const root = document.documentElement;
  const next = toggleTheme(root.dataset.theme);
  const apply = () => {
    root.dataset.theme = next;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[next]);
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && typeof document.startViewTransition === "function") {
    // The class scopes the fade timing in globals.css to theme changes only.
    root.classList.add("theme-vt");
    document
      .startViewTransition(apply)
      .finished.finally(() => root.classList.remove("theme-vt"))
      .catch(() => {});
  } else {
    apply();
  }
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage can be blocked (private mode); the theme still changes for this visit.
  }
  return next;
}
