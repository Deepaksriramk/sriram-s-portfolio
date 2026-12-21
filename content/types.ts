export type NavItem = {
  label: string;
  /** Id of the section on the home page this link scrolls to. */
  section: string;
};

export type Link = {
  label: string;
  href: string;
};

/** Heading block used at the top of most sections. */
export type SectionCopy = {
  heading: string;
  lead?: string;
};

/** Text with a highlighted (accent) ending, e.g. "I build apps that <em>ship.</em>" */
export type AccentText = {
  text: string;
  accent: string;
};

/** Poster gradient classes from the approved design. */
export type Poster = "c1" | "c2" | "c3" | "c4";

export type Project = {
  slug: string;
  /** Title on the poster card. */
  name: string;
  /** Full product name for case study pages. */
  fullName: string;
  poster: Poster;
  badge: string;
  pitch: string;
  /** false for Vinaa: no popup and no case study page. Its card opens links.playStore. */
  caseStudy: boolean;
  /** Quick-view dialog content (Appendix A). Only for projects with a case study. */
  quickView?: {
    kicker: string;
    problem: string;
    role: string;
    stack: string;
    outcome: string;
    highlights: string[];
  };
  stack: string[];
  links: { playStore?: string; github?: string; live?: string };
  /** TODO(content): real numbers. null means "not provided yet" and is never shown. */
  metrics: Record<string, string | null>;
};

/** A screenshot on a case study page. Never add any for Vinaa. */
export type Screenshot = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** One box in a case study's architecture diagram. */
export type ArchNode = {
  label: string;
  detail: string;
};

/**
 * A full case study page (/work/[slug]). Fields set to null are not written yet: in
 * development they show as a dashed TODO box, in the production build they are left out.
 */
export type CaseStudy = {
  /** Must match a project with caseStudy: true. */
  slug: string;
  tagline: string;
  status: string;
  glance: {
    role: string;
    timeline: string | null;
    team: string | null;
  };
  /** Sections written as drafts for you to edit. In development they carry a "Draft" tag. */
  drafts: ("problem" | "goals" | "solution")[];
  problem: string[] | null;
  goals: string[] | null;
  solution: string[] | null;
  architecture: {
    /** Main flow, left to right (top to bottom on phones). */
    flow: ArchNode[];
    /** Services the system also talks to. */
    connects?: ArchNode[];
  };
  features: { title: string; text: string }[];
  screenshots: Screenshot[];
  challenges: { challenge: string; solution: string }[] | null;
  learned: string[] | null;
};

export type MiniProject = {
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  href?: string;
};

export type SkillLine = {
  id: "frontend" | "backend" | "mobile" | "ai";
  name: string;
  color: string;
  /** usedIn: project names (as on the map) to highlight when the station is hovered or focused. */
  skills: { name: string; learning?: boolean; usedIn: string[] }[];
};

export type Interchange = {
  project: string;
  /** Lines this project uses. */
  lines: SkillLine["id"][];
  /** Horizontal position on the map (Appendix A geometry). */
  x: number;
};

export type TimelineItem = {
  when: string;
  title: string;
  text: string;
};

export type Achievement = {
  kind: string;
  title: string;
  text: string;
  href?: string;
};

export type Profile = {
  label: string;
  handle: string;
  monogram: string;
  href: string;
};

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
};

export type Service = {
  title: string;
  text: string;
};
