import { about, profile } from "@/content/profile";
import { site } from "@/content/site";
import { skillLines } from "@/content/skills";
import { jsonLd } from "@/lib/seo";

/** schema.org Person for search engines, built only from facts already on the site. */
export function PersonJsonLd() {
  const abs = (path: string) => new URL(path, site.url).href;
  const skills = skillLines.flatMap((l) => l.skills.filter((s) => !s.learning).map((s) => s.name));
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: abs("/"),
    image: profile.photo ? abs(`${profile.photo.base}-800.webp`) : undefined,
    jobTitle: profile.role,
    description: site.description,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Erode",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
    knowsAbout: [...new Set([...skills, ...about.toolbox])],
    sameAs: Object.values(profile.links),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
