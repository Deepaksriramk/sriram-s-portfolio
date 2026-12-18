// Intro trailer (brief section 7). Timings are seconds from page load, exactly as in Appendix A:
// t = when the card starts, d = how long it lasts. "hit" cards are the 0.2s hard cuts.
export type IntroCard = { text: string; accent?: string; t: string; d: string; hit?: boolean };

export const intro = {
  label: "Intro",
  skip: "Skip intro",
  /** Milliseconds until the intro ends on its own. */
  durationMs: 8000,
  cards: [
    { text: "Exam prep needed", accent: "one place.", t: ".2s", d: "1.6s" },
    { text: "Clinics needed", accent: "one system.", t: "1.7s", d: "1.5s" },
    { text: "One developer built", accent: "both.", t: "3.2s", d: "1.3s" },
    { text: "React.", t: "4.5s", d: ".2s", hit: true },
    { text: "Node.", t: "4.7s", d: ".2s", hit: true },
    { text: "", accent: "Postgres.", t: "4.9s", d: ".2s", hit: true },
  ] satisfies IntroCard[],
  title: {
    name: "Deepaksriram K",
    role: "Full stack and mobile developer",
    t: "5.1s",
    d: "2.9s",
    nameT: "5.2s",
    roleT: "6.1s",
  },
};
