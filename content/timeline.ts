import { igenFileStorage } from "./projects";
import type { SectionCopy, TimelineItem } from "./types";

export const proofSection: SectionCopy = {
  eyebrow: "Proof",
  heading: "Experience and education",
};

export const timeline: TimelineItem[] = [
  {
    when: "May–Aug 2026",
    title: "Software Developer Intern",
    text: `iGen Services and Solutions. Built the Talent Acquisition App with ${igenFileStorage}, Excel and PDF reports, then ran a security and performance audit.`,
  },
  {
    when: "Shipped",
    title: "Two apps on Google Play",
    text: "Vinaa and SAAI Clinic, built solo from database to mobile app.",
  },
  {
    when: "Pre-final year",
    title: "B.Tech Information Technology",
    text: "Nandha Engineering College, Erode. Currently learning Flutter.",
  },
];
