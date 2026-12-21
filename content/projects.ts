import type { MiniProject, Project, SectionCopy } from "./types";

/** Where iGEN stores files (as in the approved design). Every page reads this one value. */
export const igenFileStorage = "Google Drive";

export const workSection: SectionCopy & {
  cardCta: string;
  detailsCta: string;
  moreHeading: string;
  dialog: {
    problem: string;
    role: string;
    stack: string;
    outcome: string;
    close: string;
    fullCaseStudy: string;
    playStore: string;
  };
} = {
  heading: "Now showing",
  lead: "Four projects. Pick a card to see more.",
  cardCta: "View case study →",
  detailsCta: "View details →",
  moreHeading: "More projects",
  dialog: {
    problem: "Problem",
    role: "Role",
    stack: "Stack",
    outcome: "Outcome",
    close: "Close",
    fullCaseStudy: "Read the full case study →",
    playStore: "View on Google Play ↗",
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
    // Vinaa: quick view and Google Play link only. No case study page, no pictures anywhere on the site.
    caseStudy: false,
    quickView: {
      kicker: "Exam prep app",
      problem:
        "Students preparing for competitive exams need to practise questions, understand their results and go back to the ones they missed.",
      role: "Developement and Pushing app in play store",
      stack: "React Native, Node.js, PostgreSQL",
      outcome: "Live on Google Play",
      highlights: [
        "Timed tests in English and Tamil",
        "Error book with spaced revision",
        "Test results, progress and study streaks",
      ],
    },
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
      role: "Development and publishing the app on the Play Store",
      stack: "Android and web",
      outcome: "Live on Google Play",
      highlights: [
        "Patient records and clinical assessments",
        "Appointments, exercise plans and payments",
        "PDF reports and invoices",
      ],
    },
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Capacitor", "Node.js", "Express", "PostgreSQL"],
    links: { playStore: "https://play.google.com/store/apps/details?id=com.saai.physiotherapy" },
    metrics: {
      users: null,
      downloads: null,
      rating: null,
      records: null,
      performance: null,
      // Counted in the code (project-details/physiotherapy-clinic-management.md).
      screens: "38",
      tables: "29",
      testFiles: "22",
    },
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
        "Detects waste in images and video with YOLOv8",
        "Counts it and grades pollution by area covered",
        "Documented in a written project report",
      ],
    },
    stack: ["Python", "YOLOv8", "OpenCV"],
    links: {},
    // Fill these after a full training run on a separate validation set.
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
