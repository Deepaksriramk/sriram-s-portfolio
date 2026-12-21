import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { nav } from "@/content/site";
import { interchanges, skillLines } from "@/content/skills";
import { sec } from "@/lib/style";

describe("content", () => {
  it("nav sections are unique", () => {
    const ids = nav.map((n) => n.section);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("external links are https", () => {
    for (const url of Object.values(profile.links)) expect(url).toMatch(/^https:\/\//);
  });

  it("Vinaa has a quick view, but no case study", () => {
    const vinaa = projects.find((p) => p.slug === "vinaa");
    expect(vinaa?.caseStudy).toBe(false);
    expect(vinaa?.quickView.outcome).toBe("Live on Google Play");
    expect(vinaa?.links.playStore).toMatch(/com\.greenink\.vinaa$/);
  });

  it("every case study project has quick-view content and a unique slug", () => {
    for (const p of projects.filter((p) => p.caseStudy)) expect(p.quickView).toBeDefined();
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });

  it("the skills map keeps the approved shape: 4 lines, 2 stations each", () => {
    expect(skillLines).toHaveLength(4);
    for (const l of skillLines) expect(l.skills).toHaveLength(2);
  });

  it("interchanges only reference existing lines", () => {
    const ids = new Set(skillLines.map((l) => l.id));
    for (const c of interchanges) for (const id of c.lines) expect(ids.has(id)).toBe(true);
  });

  it("every project stop on the map matches a project, so its case study link works", () => {
    const names = projects.map((p) => p.name);
    for (const c of interchanges) expect(names).toContain(c.project);
  });
});

describe("sec", () => {
  it("formats seconds without float noise", () => {
    expect(sec(0.2 + 0.3 * 3)).toBe("1.1s");
    expect(sec(1.2 + 0.2 * 7)).toBe("2.6s");
    expect(sec(0.08 * 3)).toBe("0.24s");
  });
});
