import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { site } from "@/content/site";

/** "@SriRamKD1904" from the X profile URL. */
export const xHandle = `@${profile.links.x.split("/").filter(Boolean).pop()}`;

type PageMeta = {
  /** Page title; the layout's template adds " | Deepaksriram K". Omit for the home page. */
  title?: string;
  description: string;
  /** Path starting with "/", used for the canonical URL and og:url. */
  path: string;
  image?: { url: string; alt: string };
  type?: "website" | "article" | "profile";
};

/**
 * Canonical URL, Open Graph and Twitter card for one page. Next merges metadata one level
 * deep, so every page sets these blocks in full rather than inheriting parts of them.
 */
export function pageMeta({ title, description, path, image, type = "website" }: PageMeta): Metadata {
  const img = image ?? { url: site.og.default, alt: site.og.defaultAlt };
  const fullTitle = title ? site.titleTemplate.replace("%s", title) : site.title;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: profile.name,
      locale: site.locale,
      title: fullTitle,
      description,
      images: [{ url: img.url, width: 1200, height: 630, alt: img.alt }],
    },
    twitter: {
      card: "summary_large_image",
      creator: xHandle,
      title: fullTitle,
      description,
      images: [{ url: img.url, alt: img.alt }],
    },
  };
}

/** Escapes JSON for an inline <script> (no "</script>" or "<!--" can break out). */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
