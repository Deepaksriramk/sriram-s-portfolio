// Runs after `next build` (npm "postbuild"):
//  1. Adds a strict Content-Security-Policy <meta> to every page, listing the SHA-256 hash of
//     each inline script on that page, so no other inline script can run.
//     Also preloads the site's fonts on every page. next/font normally does this, but its font
//     list comes out empty in this project, so text waited for the stylesheet first.
//     Also fixes the names of the route data files: on Windows, Next writes them into folders
//     (__next.work/$d$slug/__PAGE__.txt) but the browser asks for one flat name
//     (__next.work.$d$slug.__PAGE__.txt), so every link preload was a 404.
//  2. Writes out/_headers (security headers for Cloudflare Pages and Netlify).
//  3. Writes out/robots.txt and out/sitemap.xml (every page that was built, except 404s).
//     Not app/robots.ts or app/sitemap.ts: Next's metadata loader breaks on the apostrophe
//     in this project's folder name.
//  4. Warns when NEXT_PUBLIC_SITE_URL is not set (canonical URLs and the sitemap need it).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import nextEnv from "@next/env";
import { headersFile, scriptPolicy } from "./security-headers.mjs";

// This runs as its own Node process, so read .env.local / .env the way `next build` does.
nextEnv.loadEnvConfig(process.cwd());

const OUT = "out";
const INLINE = /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const CHARSET = '<meta charSet="utf-8"/>';

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith(".html")) yield p;
  }
}

function* files(dir, prefix = "") {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p, `${prefix}${name}.`);
    else yield [p, prefix + name];
  }
}
let flattened = 0;
(function flatten(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name === "_next" || !statSync(p).isDirectory()) continue;
    if (!name.startsWith("__next.")) {
      flatten(p);
      continue;
    }
    for (const [from, flat] of files(p, `${name}.`)) {
      renameSync(from, join(dir, flat));
      flattened++;
    }
    rmSync(p, { recursive: true });
  }
})(OUT);

// next/font marks the files it wants preloaded with ".p.".
const fonts = readdirSync(join(OUT, "_next/static/media")).filter((f) => f.endsWith(".p.woff2"));
if (!fonts.length) throw new Error("no .p.woff2 fonts found in out/_next/static/media to preload");
const preloads = fonts
  .map(
    (f) => `<link rel="preload" as="font" type="font/woff2" crossorigin="" href="/_next/static/media/${f}"/>`,
  )
  .join("");

let pages = 0;
for (const file of htmlFiles(OUT)) {
  let html = readFileSync(file, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue; // already done
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(INLINE)) {
    if (/type="application\/ld\+json"/.test(attrs)) continue; // data, never executed
    hashes.add(createHash("sha256").update(body, "utf8").digest("base64"));
  }
  if (!html.includes(CHARSET)) throw new Error(`${file}: no ${CHARSET} to anchor the CSP meta tag`);
  const meta = `<meta http-equiv="Content-Security-Policy" content="${scriptPolicy([...hashes])}"/>`;
  html = html.replace(CHARSET, `${CHARSET}${meta}${html.includes('as="font"') ? "" : preloads}`);
  writeFileSync(file, html);
  pages++;
}
writeFileSync(join(OUT, "_headers"), headersFile());

// Same fallback as content/site.ts.
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const urls = [...htmlFiles(OUT)]
  .map((f) =>
    f
      .slice(OUT.length)
      .replace(/\\/g, "/")
      .replace(/\.html$/, "")
      .replace(/\/index$/, "/"),
  )
  .filter((p) => !/^\/(404|_not-found)/.test(p))
  .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));
const lastmod = new Date().toISOString().slice(0, 10);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((p) => `  <url><loc>${SITE}${p === "/" ? "/" : p}</loc><lastmod>${lastmod}</lastmod></url>`),
  "</urlset>",
  "",
].join("\n");
writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(
  `postbuild: script hashes and ${fonts.length} font preloads added to ${pages} pages; ${flattened} route data files renamed; wrote _headers, robots.txt, sitemap.xml (${urls.join(", ")})`,
);

if (!process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn(
    "postbuild: NEXT_PUBLIC_SITE_URL is not set, so canonical URLs, the sitemap and share links point to " +
      "http://localhost:3000. Set it to your domain before deploying.",
  );
}
