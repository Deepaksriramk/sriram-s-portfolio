import { describe, expect, it } from "vitest";
import { caseStudies, metricLabels } from "@/content/case-studies";
import { projects } from "@/content/projects";
import { resume } from "@/content/resume";

describe("case studies", () => {
  it("exist exactly for the projects that open one", () => {
    const withPage = projects.filter((p) => p.caseStudy).map((p) => p.slug);
    expect(caseStudies.map((c) => c.slug).sort()).toEqual([...withPage].sort());
    expect(withPage).toEqual(["saai-clinic", "igen", "waste-detection"]);
  });

  it("never include Vinaa", () => {
    expect(caseStudies.some((c) => c.slug === "vinaa")).toBe(false);
  });

  it("give every screenshot alt text and a size", () => {
    for (const c of caseStudies)
      for (const s of c.screenshots) {
        expect(s.alt.trim().length).toBeGreaterThan(0);
        expect(s.width).toBeGreaterThan(0);
        expect(s.height).toBeGreaterThan(0);
      }
  });

  it("have an architecture flow and features", () => {
    for (const c of caseStudies) {
      expect(c.architecture.flow.length).toBeGreaterThanOrEqual(2);
      expect(c.features.length).toBeGreaterThan(0);
    }
  });

  it("label every metric slot", () => {
    for (const p of projects) for (const k of Object.keys(p.metrics)) expect(metricLabels[k]).toBeDefined();
  });
});

describe("resume page", () => {
  it("does not publish a phone number", () => {
    expect(JSON.stringify(resume)).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
  });

  it("links to the Play Store for both live apps", () => {
    const links = resume.projects.map((p) => p.link?.href).filter(Boolean);
    expect(links).toHaveLength(2);
    for (const l of links) expect(l).toMatch(/^https:\/\/play\.google\.com\//);
  });
});
