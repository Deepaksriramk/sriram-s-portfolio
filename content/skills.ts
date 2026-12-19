import type { Interchange, SectionCopy, SkillLine } from "./types";

export const skillsSection: SectionCopy & {
  mapLabel: string;
  mapHint: string;
  openLabel: string;
  terminus: string;
  mobileSummary: string;
  usedInLabel: string;
  notUsedYet: string;
} = {
  eyebrow: "Behind the scenes",
  heading: "Skills are lines.",
  lead: "Projects are the interchanges where they meet.",
  mapLabel: "Metro map of skills converging on open to internships",
  mapHint: "Pick a project stop to open its case study.",
  // Screen-reader label for a project stop, e.g. "iGEN: open case study".
  openLabel: "open case study",
  terminus: "Open to internships",
  mobileSummary:
    "Vinaa joins Backend and Mobile. SAAI Clinic joins Frontend, Backend and Mobile. iGEN joins Frontend and Backend.",
  // Screen-reader label for a focused station, e.g. "React, used in iGEN, SAAI Clinic".
  usedInLabel: "used in",
  notUsedYet: "not used in a project yet",
};

/** The four lines, top to bottom. Two stations each, as in the approved map. */
// usedIn comes from each project's stack (resume and GitHub README).
export const skillLines: SkillLine[] = [
  {
    id: "frontend",
    name: "Frontend",
    color: "#2b50ff",
    skills: [
      { name: "React", usedIn: ["iGEN", "SAAI Clinic"] },
      { name: "TypeScript", usedIn: ["iGEN", "Vinaa", "SAAI Clinic"] },
    ],
  },
  {
    id: "backend",
    name: "Backend",
    color: "#ff7a1a",
    skills: [
      { name: "Node.js", usedIn: ["iGEN", "Vinaa", "SAAI Clinic"] },
      { name: "PostgreSQL", usedIn: ["iGEN", "Vinaa", "SAAI Clinic"] },
    ],
  },
  {
    id: "mobile",
    name: "Mobile",
    color: "#12a36b",
    skills: [
      { name: "React Native", usedIn: ["Vinaa"] },
      { name: "Flutter", learning: true, usedIn: [] },
    ],
  },
  {
    id: "ai",
    name: "AI",
    color: "#8b3dff",
    skills: [
      { name: "Python", usedIn: ["Waste Detection"] },
      { name: "YOLOv8", usedIn: ["Waste Detection"] },
    ],
  },
];

export const learningLabel = "learning";

/** Projects drawn where lines meet. Order = the order they appear on the map. */
export const interchanges: Interchange[] = [
  { project: "iGEN", lines: ["frontend", "backend"], x: 270 },
  { project: "Vinaa", lines: ["backend", "mobile"], x: 330 },
  { project: "SAAI Clinic", lines: ["frontend", "backend", "mobile"], x: 390 },
  { project: "Waste Detection", lines: ["ai"], x: 330 },
];
