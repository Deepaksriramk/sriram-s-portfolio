import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { jsonLd, pageMeta, xHandle } from "@/lib/seo";
import {
  CSP,
  FORM_ORIGIN,
  headersFile,
  scriptPolicy,
  vercelHeaders,
} from "../../scripts/security-headers.mjs";

describe("security headers", () => {
  it("vercel.json matches scripts/security-headers.mjs", () => {
    const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
    expect(vercel.headers).toEqual(vercelHeaders());
  });

  it("lets the contact form reach Web3Forms and nothing else off-site", () => {
    expect(FORM_ORIGIN).toBe("https://api.web3forms.com");
    expect(CSP).toContain(`connect-src 'self' ${FORM_ORIGIN}`);
    expect(CSP).toContain("frame-ancestors 'none'");
    expect(CSP).toContain("object-src 'none'");
    expect(CSP.match(/https:\/\//g)).toHaveLength(1);
  });

  it("writes a _headers file for every path", () => {
    const file = headersFile();
    expect(file.startsWith("/*\n")).toBe(true);
    expect(file).toContain("  X-Content-Type-Options: nosniff");
    expect(file).toContain("/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable");
  });

  it("builds the per-page script policy from hashes", () => {
    expect(scriptPolicy(["abc=", "def="])).toBe(
      "script-src 'self' 'sha256-abc=' 'sha256-def='; object-src 'none'; base-uri 'self'",
    );
    expect(scriptPolicy([])).toBe("script-src 'self'; object-src 'none'; base-uri 'self'");
  });
});

describe("SEO helpers", () => {
  it("gives each page a canonical URL and a full share card", () => {
    const m = pageMeta({ title: "Resume", description: "d", path: "/resume" });
    expect(m.alternates?.canonical).toBe("/resume");
    expect(m.openGraph).toMatchObject({ url: "/resume", title: "Resume | Deepaksriram K" });
    expect(m.twitter).toMatchObject({ card: "summary_large_image", creator: "@SriRamKD1904" });
  });

  it("escapes JSON-LD so it can't close its script tag", () => {
    expect(jsonLd({ a: "</script><script>alert(1)</script>" })).not.toContain("</script>");
    expect(xHandle).toBe("@SriRamKD1904");
  });
});

describe("web app manifest", () => {
  it("matches the site description and lists every icon", async () => {
    const { site } = await import("@/content/site");
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest.description).toBe(site.description);
    for (const icon of manifest.icons) expect(() => readFileSync(`public${icon.src}`)).not.toThrow();
  });
});
