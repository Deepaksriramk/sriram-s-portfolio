import type { SectionCopy, Service } from "./types";

// Shown only when site.showServices is true.
export const servicesSection: SectionCopy = {
  eyebrow: "Services",
  heading: "How I can help",
};

export const services: Service[] = [
  { title: "Web apps", text: "Responsive React and TypeScript front ends backed by Node.js." },
  { title: "Mobile apps", text: "Android apps with React Native, published to Google Play." },
  {
    title: "REST APIs and databases",
    text: "Express APIs with PostgreSQL schemas designed for the product.",
  },
  { title: "AI features", text: "Computer vision with YOLO and OpenCV, and LLM features with RAG." },
];
