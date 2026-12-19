import type { NavItem } from "./types";

export const site = {
  // TODO(content): your custom domain, e.g. https://yourname.dev. Set NEXT_PUBLIC_SITE_URL when you deploy.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  title: "Deepaksriram K | Full stack and mobile developer",
  titleTemplate: "%s | Deepaksriram K",
  description:
    "Deepaksriram K is a full stack and mobile developer in Erode, India, with two apps live on Google Play built with React, Node.js and PostgreSQL.",
  locale: "en_IN",
  // Share images, made by scripts/og.mjs (1200×630).
  og: {
    default: "/og/default.png",
    defaultAlt: "Deepaksriram K, full stack and mobile developer. I build apps that ship.",
  },
  skipLink: "Skip to content",
  themeToggleLabel: "Toggle theme",
  menuLabel: "Menu",
  /** Before each section label on the home page, with its number: "Scene 02: Work". */
  sceneLabel: "Scene",
  palette: {
    buttonLabel: "Search (Ctrl+K or ⌘K)",
    title: "Search the site",
    placeholder: "Search sections, projects and actions…",
    empty: "No results",
    hint: "↑ ↓ to move · Enter to open · Esc to close",
    groups: { sections: "Section", projects: "Project", actions: "Action", links: "Link" },
    actions: { theme: "Toggle light and dark theme", email: "Email me", resume: "Open resume" },
    achievements: "Achievements",
  },
  notFound: {
    title: "Page not found",
    eyebrow: "404",
    heading: { text: "This scene didn’t make the", accent: "final cut." },
    lead: "The page you’re looking for doesn’t exist or has moved.",
    home: "Back to home",
    work: "See my work",
  },
  /** Optional sections, off by default (brief 5.8 and 5.9). */
  showServices: false,
  showBlog: false,
} as const;

/** Header links, in page order. */
export const nav: readonly NavItem[] = [
  { label: "Work", section: "work" },
  { label: "Skills", section: "skills" },
  { label: "About", section: "about" },
  { label: "Proof", section: "proof" },
  { label: "Contact", section: "contact" },
];
