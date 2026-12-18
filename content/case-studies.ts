import { igenFileStorage } from "./projects";
import type { CaseStudy } from "./types";

/** Labels on every case study page. */
export const caseStudyCopy = {
  eyebrow: "Case study",
  backToWork: "← All work",
  tocLabel: "On this page",
  sections: {
    glance: "At a glance",
    problem: "Problem",
    goals: "Goals",
    solution: "Solution",
    architecture: "Architecture",
    features: "Key features",
    screenshots: "Screenshots",
    challenges: "Challenges",
    results: "Results",
    learned: "What I learned",
  },
  glance: { role: "Role", timeline: "Timeline", team: "Team", stack: "Stack" },
  links: { playStore: "Google Play", github: "GitHub", live: "Live app" },
  architectureLabel: "How the parts connect",
  connectsLabel: "Also connects to",
  challengeLabel: "Challenge",
  solvedLabel: "How I solved it",
  moreLabel: "More case studies",
  prev: "Previous project",
  next: "Next project",
  gallery: {
    open: "Open screenshot",
    close: "Close",
    prev: "Previous screenshot",
    next: "Next screenshot",
    counter: (i: number, n: number) => `${i} of ${n}`,
  },
  // Shown in development only, so placeholders never reach the live site.
  draftTag: "Draft",
  todo: {
    timeline: "TODO(content): when you built it, e.g. “Jan–Mar 2026”.",
    team: "TODO(content): team size and who did what.",
    problem: "TODO(content): the problem, in two or three sentences.",
    goals: "TODO(content): three or four goals.",
    solution: "TODO(content): how you solved it.",
    screenshots: "TODO(content): screenshots or short clips, each with alt text (public/projects/<slug>/).",
    challenges: "TODO(content): one to three hard problems and how you solved them.",
    results: "TODO(content): real numbers for these slots:",
    learned: "TODO(content): what you learned, two or three points.",
  },
};

/** Labels for the metric slots in content/projects.ts. */
export const metricLabels: Record<string, string> = {
  users: "Users",
  downloads: "Downloads",
  rating: "Rating",
  questions: "Questions",
  records: "Records",
  accuracy: "Accuracy",
  mAP: "mAP",
  datasetSize: "Dataset size",
  performance: "Performance",
};

/*
 * Case studies, seeded from your resume, your GitHub README and the master prompt.
 * Problem, goals and solution are DRAFTS written from those facts: edit them into your own
 * words. Everything set to null is still to be written (see the TODO text above).
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: "saai-clinic",
    tagline: "Patient assessment and management for a physiotherapy clinic, on Android and the web.",
    status: "Live on Google Play",
    glance: {
      role: "Solo full stack developer",
      timeline: null, // TODO(content)
      team: "Solo",
    },
    drafts: ["problem", "goals", "solution"],
    problem: [
      "A physiotherapy clinic in Erode needed patient records, assessments, treatment plans and payments in one place, along with evaluation reports it could hand to patients.",
    ],
    goals: [
      "Register patients and keep each patient’s history in one record.",
      "Let doctors and therapists record detailed assessments.",
      "Plan treatment and keep track of follow-ups and payments.",
      "Produce PDF evaluation reports automatically.",
    ],
    solution: [
      "I built the app on my own, from the database to the screen. The front end is React and TypeScript, packaged for Android with Capacitor and also served on the web.",
      "It talks to a Node.js and Express API backed by PostgreSQL, and patient evaluation reports come out as PDFs automatically.",
    ],
    architecture: {
      flow: [
        { label: "Android and web app", detail: "React, TypeScript, Vite, Tailwind CSS, Capacitor" },
        { label: "API", detail: "Node.js, Express" },
        { label: "Database", detail: "PostgreSQL" },
      ],
    },
    features: [
      { title: "Patient registration", text: "Each patient gets one record that holds their whole history." },
      {
        title: "Assessments",
        text: "Doctor and therapist assessments, including range of motion, muscle power, and neurological and cardiovascular exams.",
      },
      { title: "Treatment plans", text: "Plans recorded against each patient’s assessment." },
      { title: "Follow-ups and payments", text: "Follow-up visits and payments tracked in the same record." },
      { title: "PDF evaluation reports", text: "Evaluation reports generated as PDFs." },
    ],
    screenshots: [], // TODO(content)
    challenges: null, // TODO(content)
    learned: null, // TODO(content)
  },
  {
    slug: "igen",
    tagline: "A talent acquisition system for a recruitment and placement team, built during my internship.",
    status: "Internship product",
    glance: {
      role: "Software developer intern, iGen Services and Solutions",
      timeline: "May–Aug 2026",
      team: null, // TODO(content)
    },
    drafts: ["problem", "goals", "solution"],
    problem: [
      "iGen’s recruitment and placement team needed to follow every candidate from first contact to joining, across many client companies and their hiring pipelines, in one system.",
    ],
    goals: [
      "Track each candidate from first contact to joining.",
      "Manage client companies and their hiring pipelines.",
      "Keep resumes in cloud storage and move records in and out with Excel.",
      "Produce PDF reports.",
    ],
    solution: [
      `I built a web app in React, TypeScript and Material UI on a Node.js, Express and PostgreSQL API. Resumes are stored in ${igenFileStorage}, records move in and out through Excel, and reports come out as PDFs.`,
      "I also ran an automated audit covering security, performance and deployment readiness.",
    ],
    architecture: {
      flow: [
        { label: "Web app", detail: "React, TypeScript, Vite, Material UI" },
        { label: "API", detail: "Node.js, Express" },
        { label: "Database", detail: "PostgreSQL" },
      ],
      connects: [
        { label: igenFileStorage, detail: "Resume storage" },
        { label: "GreyHR", detail: "Archive of joined candidates" },
      ],
    },
    features: [
      {
        title: "Candidate tracking",
        text: "From first contact to joining, with resumes kept in cloud storage.",
      },
      { title: "Clients and pipelines", text: "Client companies and their hiring pipelines in one place." },
      { title: "Interview calendar", text: "Interviews scheduled on a calendar." },
      { title: "Dashboard", text: "An overview of the team’s work." },
      { title: "GreyHR archive", text: "Joined candidates are archived to GreyHR." },
      { title: "Notes and notifications", text: "Notes on candidates and notifications for the team." },
      { title: "History timeline", text: "A history timeline for every candidate." },
      { title: "Global search", text: "Search across the whole system." },
      { title: "Excel and PDF", text: "Excel import and export, and PDF reports." },
    ],
    screenshots: [], // TODO(content): only if iGen allows screenshots to be shown publicly.
    challenges: null, // TODO(content)
    learned: null, // TODO(content)
  },
  {
    slug: "waste-detection",
    tagline: "A computer vision system that finds waste in images and video and measures how much there is.",
    status: "YOLOv8 · Semester project",
    glance: {
      role: "Team member", // TODO(content): your part in the team
      timeline: "Semester project", // TODO(content): dates
      team: "Team of four",
    },
    drafts: ["problem", "goals", "solution"],
    problem: [
      "Waste needs to be detected and measured automatically from images and video, so that pollution can be graded the same way every time.",
    ],
    goals: [
      "Detect plastic, paper and cardboard, and metal.",
      "Work on both images and videos.",
      "Count detections and estimate the area the waste covers.",
      "Grade pollution as Low, Medium or High.",
    ],
    solution: [
      "We used Ultralytics YOLO (YOLOv8) to detect plastic, paper and cardboard, and metal, then OpenCV to draw bounding boxes, count detections and estimate the area the waste covers.",
      "From those numbers the system grades pollution as Low, Medium or High. The project is documented in a full written report.",
    ],
    architecture: {
      flow: [
        { label: "Image or video", detail: "Input" },
        { label: "Detection", detail: "Ultralytics YOLO (YOLOv8)" },
        { label: "Quantification", detail: "OpenCV: boxes, counts, area" },
        { label: "Severity", detail: "Low, Medium or High" },
      ],
    },
    features: [
      { title: "Three waste types", text: "Plastic, paper and cardboard, and metal." },
      { title: "Images and video", text: "Works on still images and on video." },
      { title: "Bounding boxes and counts", text: "Every detection is boxed and counted." },
      { title: "Area estimate", text: "Estimates the area the waste covers." },
      { title: "Severity grade", text: "Grades pollution as Low, Medium or High." },
      { title: "Written report", text: "Documented in a full project report." },
    ],
    screenshots: [], // TODO(content)
    challenges: null, // TODO(content)
    learned: null, // TODO(content)
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
