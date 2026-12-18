import type { Achievement, Profile, SectionCopy } from "./types";
import { profile } from "./profile";

export const achievementsSection: SectionCopy & { profilesHeading: string; certificationsHeading: string } = {
  eyebrow: "Achievements",
  heading: "Competitions and profiles",
  lead: "Hackathon entries, certifications and where I practise.",
  profilesHeading: "Coding profiles",
  certificationsHeading: "Certifications",
};

// TODO(verify): both entries come from your public profile.
export const competitions: Achievement[] = [
  {
    kind: "innoWAH! 2026-27",
    title: "SewerBot",
    text: "An AI manhole inspection and cleaning robot concept, entered with team Forge.",
  },
  {
    kind: "HackerRank Orchestrate · Dec 2026",
    title: "Ad budget agent",
    text: "An AI agent that allocates ad budgets.",
  },
];

// TODO(content): certifications. The block is hidden while this list is empty.
export const certifications: Achievement[] = [];

export const codingProfiles: Profile[] = [
  { label: "GitHub", handle: "Deepaksriramk", monogram: "GH", href: profile.links.github },
  { label: "LeetCode", handle: "Deepaksriram", monogram: "LC", href: profile.links.leetcode },
  { label: "HackerRank", handle: "sriram934596", monogram: "HR", href: profile.links.hackerrank },
];
