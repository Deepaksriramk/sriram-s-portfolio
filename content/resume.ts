import { igenFileStorage, projects } from "./projects";
import { profile } from "./profile";

const playStore = (slug: string) => projects.find((p) => p.slug === slug)?.links.playStore;

/**
 * The /resume page, taken from your resume PDF (public/resume.pdf). Your phone number is left
 * out of the web page on purpose: it stays only in the PDF.
 * TODO(verify): your PDF headline is "AI Engineer | Full-Stack Developer"; the site uses
 * profile.role ("Software developer"). This page follows the site.
 */
export const resume = {
  title: "Resume",
  description: `Resume of ${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}.`,
  download: "Download PDF",
  print: "Print",
  contactLabel: "Contact",
  contact: [
    { label: profile.email, href: `mailto:${profile.email}` },
    { label: "github.com/Deepaksriramk", href: profile.links.github },
    { label: "linkedin.com/in/deepaksriramk1904", href: profile.links.linkedin },
    { label: "leetcode.com/u/Deepaksriram", href: profile.links.leetcode },
  ],
  summaryHeading: "Summary",
  summary:
    "Aspiring AI engineer and full stack developer with hands-on experience in computer vision (Ultralytics YOLO, OpenCV) and LLM-based applications (RAG, LangChain). Experienced in building and publishing production applications, with two apps live on Google Play, and in delivering scalable web solutions using React, Node.js and PostgreSQL.",
  experienceHeading: "Experience",
  experience: [
    {
      title: "Software Developer Intern",
      org: "iGen Services and Solutions Pvt. Ltd.",
      when: "May–Aug 2026",
      where: "Erode, Tamil Nadu",
      points: [
        "Developed an employee management and tracking system for recruitment and placement using React, TypeScript, Node.js, Express and PostgreSQL.",
        `Integrated ${igenFileStorage} file storage, Excel import and export, and PDF reports, and ran an automated audit covering security, performance and deployment readiness.`,
      ],
    },
  ],
  projectsHeading: "Projects",
  projects: [
    {
      name: "Vinaa: gamified exam preparation app",
      stack: "React Native, Express, PostgreSQL, Redis",
      link: { label: "Google Play", href: playStore("vinaa") },
      points: [
        "Built a gamified exam prep app for TNPSC, TNUSRB and TRB aspirants: the Express backend and the React Native app, with an Error Vault, a spaced revision scheduler and leaderboards.",
        "Timed tests in English and Tamil with the time limit enforced on the server, and spreadsheet question imports that are validated before anything is saved.",
      ],
    },
    {
      name: "SAAI Physiotherapy: patient assessment and management system",
      stack: "React, Node.js, PostgreSQL",
      link: { label: "Google Play", href: playStore("saai-clinic") },
      points: [
        "Built a digital patient assessment system for a physiotherapy clinic, with a Node.js backend, a PostgreSQL database and automated PDF patient reports.",
        "Added role-based access for patients, nurses, doctors and administrators, and appointment booking that prevents double bookings.",
      ],
    },
    {
      name: "AI waste detection and quantification system",
      stack: "Python, Ultralytics YOLO, OpenCV",
      link: null as { label: string; href: string | undefined } | null,
      points: [
        "Built a computer vision system that detects waste such as plastic, paper and cardboard, and metal in images and videos.",
        "Drew bounding boxes, counted detections and estimated the area covered by waste, then graded pollution as Low, Medium or High.",
      ],
    },
  ],
  skillsHeading: "Skills",
  skills: [
    { area: "AI / ML", items: "Computer vision, Ultralytics YOLO, OpenCV, LLMs, RAG, LangChain, ChromaDB" },
    { area: "Languages", items: "Python, Java, SQL, JavaScript, TypeScript" },
    { area: "Back end and front end", items: "FastAPI, Node.js, Express, NestJS, React, React Native" },
    { area: "Databases", items: "PostgreSQL, MySQL, Redis" },
    { area: "Tools", items: "Git, GitHub, VS Code, Render, Figma" },
  ],
  educationHeading: "Education",
  education: {
    degree: profile.education.degree,
    school: profile.education.school,
    detail: `CGPA ${profile.education.cgpa} · Pursuing · ${profile.location}`,
  },
  interestsHeading: "Areas of interest",
  interests: [
    "Generative AI and LLM applications",
    "RAG systems",
    "Computer vision",
    "Full stack development",
    "Database design",
    "Data structures and algorithms",
  ],
};
