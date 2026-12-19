/**
 * The poster move: a plain copy of a project's poster travels from where it was clicked to
 * where it lands (quick view header, case study header, or back to its card). Only transform and
 * opacity change, so the graphics card can run it alone, even while a page is still loading.
 * (The View Transitions API was tried first: its first run after a page load dropped most frames.)
 * Without support, or with reduced motion, everything simply changes place at once.
 */
type Box = { left: number; top: number; width: number; height: number };

const MOVE = 560; // ms
const LAND = MOVE * 0.62; // by now the poster has all but arrived: show the real one
const VEIL = 170;
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"; // quick start, soft landing

export const canFly = () =>
  typeof HTMLElement.prototype.showPopover === "function" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

const boxOf = (el: Element): Box => el.getBoundingClientRect();
/** The quick view header already has the dark wash of amber and green posters. */
const look = (from: Element, poster: string) => (from.matches(".dh") ? `${poster} dark` : poster);

/** Everything the current move added to the page, so a new move can replace it at once. */
let cleanup: (() => void)[] = [];
function reset() {
  cleanup.forEach((f) => f());
  cleanup = [];
  leaving = null;
}

function add(className: string) {
  const el = document.createElement("div");
  el.className = className;
  el.setAttribute("aria-hidden", "true");
  cleanup.push(() => el.remove());
  return el;
}

/** The move is over with this animation. Cancelled by a newer move, which must not be cleaned up. */
function finishWith(a: Animation) {
  a.onfinish = reset;
  cleanup.push(() => {
    a.onfinish = null;
  });
}

/** Put a copy of the poster over the page and over any open dialog. */
function lift(from: Box, poster: string) {
  const stage = add("fly");
  stage.setAttribute("popover", "manual");
  const copy = document.createElement("div");
  copy.className = `fly-p ${poster}`;
  place(copy, from);
  stage.append(copy);
  document.body.append(stage);
  stage.showPopover();
  copy.animate({ opacity: [0, 1] }, { duration: 90 });
  return { copy, from };
}

function place(el: HTMLElement, b: Box) {
  Object.assign(el.style, {
    left: `${b.left}px`,
    top: `${b.top}px`,
    width: `${b.width}px`,
    height: `${b.height}px`,
  });
}

function land({ copy, from }: ReturnType<typeof lift>, target: HTMLElement, hide: boolean) {
  const to = boxOf(target);
  place(copy, to);
  const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  copy.animate({ transform: [start, "none"] }, { duration: MOVE, easing: EASE });
  if (hide) {
    // Two copies of the same title would show otherwise.
    const wait = target.animate({ opacity: [0, 0] }, { duration: LAND });
    cleanup.push(() => wait.cancel());
  }
  const end = copy.animate({ opacity: [1, 0] }, { duration: 240, delay: LAND, easing: "ease", fill: "both" });
  finishWith(end);
}

/** Between two places on this page. target is read after the change, when it is in place. */
export function movePoster(from: Element, poster: string, target: HTMLElement, hide = true) {
  const box = boxOf(from);
  reset();
  land(lift(box, look(from, poster)), target, hide);
}

/* ----- To another page: cover the old one, change page, then land on the new one. ----- */

type Leaving = { veil: HTMLElement; flight: ReturnType<typeof lift> | null };
let leaving: Leaving | null = null;
let latest = 0;

export async function leavePage(from: Element | null, poster: string | undefined, go: () => void) {
  const box = from && boxOf(from);
  reset();
  // Below the site header, which stays in place.
  const veil = add("fly-v");
  document.body.append(veil);
  const flight = from && box && poster ? lift(box, look(from, poster)) : null;
  const mine = (leaving = { veil, flight });
  const id = ++latest;
  // If the new page never arrives, don't leave the old one covered.
  const timer = setTimeout(() => leaving === mine && reset(), 10_000);
  cleanup.push(() => clearTimeout(timer));
  veil.animate({ opacity: [0, 1] }, { duration: VEIL, easing: "ease-out", fill: "both" });
  // A timer, not the animation's end: the click must lead somewhere whatever happens to the veil.
  await new Promise((done) => setTimeout(done, VEIL));
  if (latest === id) go();
}

/** The new page is in place (after its scroll position is set). */
export function arrive() {
  if (!leaving) return;
  const { veil, flight } = leaving;
  leaving = null;
  const clear = veil.animate({ opacity: [1, 0] }, { duration: 380, easing: "ease", fill: "both" });
  const target = document.querySelector<HTMLElement>("[data-poster]");
  if (flight && target) land(flight, target, true);
  else finishWith(clear);
}
