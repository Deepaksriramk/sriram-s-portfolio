import type { MiniProject, Project, SectionCopy } from "./types";

/** Where iGEN stores files (as in the approved design). Every page reads this one value. */
export const igenFileStorage = "Google Drive";

export const workSection: SectionCopy & {
  cardCta: string;
  storeCta: string;
  moreHeading: string;
  dialog: {
    problem: string;
    role: string;
    stack: string;
    outcome: string;
    close: string;
    fullCaseStudy: string;
  };
} = {
  heading: "Now showing",
  lead: "Four projects. Pick a card to see more.",
  cardCta: "View case study →",
  storeCta: "View on Google Play ↗",
  moreHeading: "More projects",
  dialog: {
    problem: "Problem",
    role: "Role",
    stack: "Stack",
    outcome: "Outcome",
    close: "Close",
    fullCaseStudy: "Read the full case study →",
  },
};

/** Featured projects, in card order. */
export const projects: Project[] = [
  {
    slug: "vinaa",
    name: "Vinaa",
    fullName: "Vinaa: gamified exam preparation app",
    poster: "c1",
    badge: "Live on Google Play",
    pitch: "Exam prep app",
    // Vinaa: the card opens its Google Play page. No popup, no case study page, no pictures anywhere on the site.
    caseStudy: false,
    stack: ["React Native", "Expo", "TypeScript", "Node.js", "Express", "PostgreSQL", "Redis"],
    links: { playStore: "https://play.google.com/store/apps/details?id=com.greenink.vinaa" },
    metrics: { users: null, downloads: null, rating: null, questions: null, performance: null },
  },
  {
    slug: "saai-clinic",
    name: "SAAI Clinic",
    fullName: "SAAI Physiotherapy Clinic",
    poster: "c2",
    badge: "Live on Google Play",
    pitch: "Clinic management",
    caseStudy: true,
    quickView: {
      kicker: "Clinic management app",
      problem: "A physiotherapy clinic needed patient records, treatment plans and payments in one place.",
      role: "Solo full stack developer",
      stack: "Android and web",
      outcome: "Live on Google Play",
      highlights: [
        "Patient registration and assessments",
        "Treatment plans, follow-ups and payments",
        "PDF evaluation reports",
      ],
    },
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Capacitor", "Node.js", "Express", "PostgreSQL"],
    links: { playStore: "https://play.google.com/store/apps/details?id=com.saai.physiotherapy" },
    metrics: { users: null, downloads: null, rating: null, records: null, performance: null },
  },
  {
    slug: "igen",
    name: "iGEN",
    fullName: "iGEN Talent Acquisition App",
    poster: "c3",
    badge: "Internship product",
    pitch: "Talent acquisition",
    caseStudy: true,
    quickView: {
      kicker: "Internship product",
      problem: "A recruitment and placement team needed to track talent acquisition work in one system.",
      role: "Software developer intern, iGen Services and Solutions",
      stack: `Web app, ${igenFileStorage}, Excel and PDF reports`,
      outcome: "Delivered during my internship (May–Aug 2026)",
      highlights: [
        "The Talent Acquisition App",
        `${igenFileStorage}, Excel import and export, PDF reports`,
        "A security, performance and deployment audit",
      ],
    },
    stack: ["React", "TypeScript", "Vite", "Material UI", "Node.js", "Express", "PostgreSQL"],
    links: { live: "https://ta.igenss.com/login" },
    metrics: { users: null, records: null, performance: null },
  },
  {
    slug: "waste-detection",
    name: "Waste Detection",
    fullName: "AI Waste Detection and Quantification System",
    poster: "c4",
    badge: "YOLOv8",
    pitch: "AI project",
    caseStudy: true,
    quickView: {
      kicker: "AI project",
      problem: "Waste needs to be detected and measured automatically from images.",
      role: "Team of four (semester project)",
      stack: "Python, YOLOv8",
      outcome: "Completed with a full project report",
      highlights: [
        "Detects waste in images with YOLOv8",
        "Quantifies the detected waste",
        "Documented in a written project report",
      ],
    },
    stack: ["Python", "YOLOv8", "OpenCV"],
    links: {},
    metrics: { mAP: null, datasetSize: null, accuracy: null, performance: null },
  },
];

/** Smaller projects, shown as compact cards under the poster grid. */
export const moreProjects: MiniProject[] = [
  {
    name: "Wandr",
    kind: "Travel destination explorer",
    summary: "Interactive maps, real-time weather and destination recommendations in a responsive web app.",
    stack: ["React", "Express", "MySQL", "Leaflet"],
  },
  {
    // TODO(verify): Smart Classroom Noise Monitor details.
    name: "Smart Classroom Noise Monitor",
    kind: "ESP32 project",
    summary: "An ESP32 device that monitors noise levels in a classroom.",
    stack: ["ESP32"],
  },
];
