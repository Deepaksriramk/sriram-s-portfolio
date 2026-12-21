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
  solvedLabel: "How it was solved",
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
  screens: "App screens",
  tables: "Database tables",
  testFiles: "Backend test files",
};

/*
 * Case studies. SAAI Clinic and Waste Detection follow your project-details files (Dec 2026).
 * iGEN's problem, goals and solution are still DRAFTS written from your resume and GitHub README.
 * Everything set to null is still to be written (see the TODO text above).
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: "saai-clinic",
    tagline:
      "Patient records, assessments, appointments, treatment and billing for a clinic, on Android and the web.",
    status: "Live on Google Play",
    glance: {
      role: " Developement and Pushing app in play store",
      timeline: "Apr–Dec 2026",
      team: "Solo",
    },
    drafts: [],
    problem: [
      "Physiotherapy teams work across patient intake, assessments, appointments, treatment plans, visits, billing and reports. When those are kept apart, it is hard to follow one patient’s care from start to finish.",
    ],
    goals: [
      "Bring patient and staff work into one app for daily clinic use.",
      "Record structured clinical assessments and patient history.",
      "Coordinate appointments, therapists, exercise plans and session checkouts.",
      "Produce patient reports and bills from the saved records.",
    ],
    solution: [
      "I built one app for the web and Android, with separate workspaces for patients, nurses, doctors and administrators. It covers patient records, assessment forms, appointment booking, exercise plans, session checkout and reports.",
      "The front end is React and TypeScript, packaged for Android with Capacitor. It talks to a Node.js and Express API with token-based login and a PostgreSQL database, and the reports and invoices are generated as PDFs with PDFKit.",
    ],
    architecture: {
      flow: [
        { label: "Android and web app", detail: "React, TypeScript, Vite, Tailwind CSS, Capacitor" },
        { label: "API", detail: "Node.js, Express, JWT, Zod" },
        { label: "Database", detail: "PostgreSQL" },
      ],
      connects: [
        { label: "PDF reports", detail: "Reports and invoices, made with PDFKit" },
        { label: "Private file storage", detail: "Patient attachments, S3-compatible" },
      ],
    },
    features: [
      {
        title: "Clinical assessments",
        text: "Forms for patient history, symptoms, vitals, diagnosis and clinical examinations.",
      },
      {
        title: "Movement and strength",
        text: "Range of motion and muscle power recorded for the left and right side, with checks on every value.",
      },
      {
        title: "Appointment booking",
        text: "Shows the open slots, and the server stops a therapist from being booked twice.",
      },
      {
        title: "Role-based access",
        text: "Patients, nurses, doctors and administrators each get their own screens.",
      },
      { title: "Exercise plans", text: "A plan for each patient, built from a reusable exercise library." },
      { title: "Session checkout", text: "Payment, follow-up and patient status handled in one step." },
      {
        title: "PDF reports",
        text: "Reports can be previewed and downloaded, and invoices are generated too.",
      },
      {
        title: "Private attachments",
        text: "Uploaded files are checked by type and kept in private storage.",
      },
    ],
    screenshots: [], // TODO(content)
    challenges: [
      {
        challenge:
          "A patient belongs to one doctor but can be treated by different therapists. Changing the therapist must not change who owns the patient.",
        solution:
          "I stored the owning doctor and the supervising therapist as separate fields, limited each person to the patients they should see, and covered those rules with tests.",
      },
      {
        challenge: "Clinical data comes in many shapes, but every PDF report has to look the same.",
        solution:
          "I added one step that puts the data into a standard form before it is drawn, and layout tests for reports that run over several pages.",
      },
      {
        challenge: "Two bookings can compete for the same therapist and time slot.",
        solution:
          "I count bookings per therapist and for the whole clinic, check for conflicts on the server, and test that overlapping bookings are refused.",
      },
    ],
    learned: [
      "Keep patient ownership separate from therapist assignment, so a change of therapist changes nothing else.",
      "Put clinical data into one standard form before showing it in a preview or a PDF.",
      "Test booking conflicts on the server, not only on the booking screen.",
    ],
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
      { title: "Employee management", text: "Employee records kept in the same system as candidates." },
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
    drafts: [],
    problem: [
      "Waste in photos and videos is slow to count by hand, especially when someone needs a quick summary of a scene. Two people can also judge the same scene differently.",
    ],
    goals: [
      "Detect plastic, paper and cardboard, and metal in images and video.",
      "Count the objects and estimate how much of the picture they cover.",
      "Grade every scene as Low, Medium or High pollution.",
      "Save marked-up results, and support training a custom detector.",
    ],
    solution: [
      "We built a Python command-line tool that takes an image or a video, finds the waste with Ultralytics YOLO (YOLOv8), and uses OpenCV to draw the boxes and save a marked-up copy. Video is processed frame by frame.",
      "The grade comes from the share of the picture covered by detection boxes. It is a visual estimate, not a measurement of real-world volume.",
    ],
    architecture: {
      flow: [
        { label: "Image or video", detail: "Python command-line tool" },
        { label: "Detection", detail: "Ultralytics YOLO (YOLOv8)" },
        { label: "Quantification", detail: "OpenCV: boxes, counts, area" },
        { label: "Severity", detail: "Low, Medium or High" },
      ],
    },
    features: [
      { title: "Image analysis", text: "Finds and counts waste in a picture, then saves a marked-up copy." },
      {
        title: "Video analysis",
        text: "Works through a video frame by frame, with an optional live preview.",
      },
      {
        title: "Area-based grade",
        text: "Low, Medium or High, from how much of the picture the waste covers.",
      },
      { title: "Three waste types", text: "Plastic, paper and cardboard, and metal." },
      {
        title: "Choice of models",
        text: "Standard YOLOv8, custom-trained models, or YOLO-World with text prompts.",
      },
      { title: "Custom training", text: "A training script with adjustable dataset, epochs and image size." },
      { title: "Written report", text: "Documented in a full project report." },
    ],
    screenshots: [], // TODO(content)
    challenges: [
      {
        challenge:
          "The number of objects says little about a scene: one large pile can matter more than ten small pieces.",
        solution:
          "We graded each scene by the area the detections cover instead of their count, and kept the limits for Low, Medium and High in one place.",
      },
      {
        challenge:
          "Standard YOLOv8, YOLO-World and custom models each need to be told what counts as waste in a different way.",
        solution:
          "We gave each kind its own path: text prompts for YOLO-World, and a filter that ignores everyday objects for standard YOLOv8.",
      },
      {
        challenge: "Images and videos need different handling, even with the same detector.",
        solution:
          "We split them: images are processed once, while videos are read, marked up and written back frame by frame.",
      },
    ],
    learned: [
      "Keep the scoring rule in one place, so detection and grading always agree.",
      "Images and videos need separate handling, even when they share a detector.",
      "Check the labels and the train and validation split before trusting a model’s score.",
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
