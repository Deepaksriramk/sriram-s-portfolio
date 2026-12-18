/**
 * Intro state lives on <html data-intro>:
 *   play    → intro is showing, page scroll is locked
 *   leaving → fading out (0.6s), page already scrollable
 *   done    → removed (display: none)
 *   skip    → never shown (seen this session, reduced motion, or not the home page)
 * Add ?intro to the home page URL to replay it on demand (still skipped under reduced motion).
 * Without JavaScript the attribute is missing and CSS keeps the intro hidden.
 */
export const INTRO_SEEN_KEY = "seen";
export const INTRO_DONE_EVENT = "intro:done";

/** Runs in <head> before first paint: decide whether the intro plays. */
export const introInitScript = `(function(){var R=document.documentElement,s;try{s=sessionStorage.getItem("${INTRO_SEEN_KEY}")}catch(e){}R.dataset.intro=location.pathname==="/"&&(!s||/[?&]intro\\b/.test(location.search))&&!matchMedia("(prefers-reduced-motion: reduce)").matches?"play":"skip"})()`;

/**
 * Runs right after the intro markup is parsed, like the script at the end of Appendix A, so
 * the 8s timer and the Skip button work from the first frame (before React hydrates).
 */
export function introRunScript(durationMs: number): string {
  return `(function(){var R=document.documentElement;if(R.dataset.intro!=="play")return;var done=false,sk=document.getElementById("skip");function end(){if(done)return;done=true;R.dataset.intro="leaving";try{sessionStorage.setItem("${INTRO_SEEN_KEY}","1")}catch(e){}if(document.activeElement===sk){var m=document.getElementById("main");if(m)m.focus({preventScroll:true})}setTimeout(function(){R.dataset.intro="done"},600);window.dispatchEvent(new Event("${INTRO_DONE_EVENT}"))}setTimeout(end,${durationMs});if(sk)sk.addEventListener("click",end)})()`;
}

/** Calls fn once the intro has finished (or straight away if it is not playing). */
export function afterIntro(fn: () => void): () => void {
  if (document.documentElement.dataset.intro !== "play") {
    fn();
    return () => {};
  }
  const handler = () => fn();
  window.addEventListener(INTRO_DONE_EVENT, handler, { once: true });
  return () => window.removeEventListener(INTRO_DONE_EVENT, handler);
}
