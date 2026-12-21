// Renders the Open Graph share images (1200×630 PNG) with the site's own fonts, in a browser.
// Run by hand when the name, role, photo or a case study's tagline changes:
//   node scripts/og.mjs   → public/og/default.png and public/og/<slug>.png
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(".");
const file = (p) => pathToFileURL(join(root, p)).href;
const tmp = join(root, "compare", "og-src");
mkdirSync(tmp, { recursive: true });
mkdirSync("public/og", { recursive: true });

// Kept in step with content/ (plain .mjs can't import the .ts content files).
const PERSON = {
  name: "Deepaksriram K",
  role: "Software developer",
  status: "Open to Internships & Collaborative Projects",
  headline: ["I build apps that solve", "real problems."],
};
const STUDIES = [
  {
    slug: "saai-clinic",
    title: "SAAI Physiotherapy Clinic",
    status: "Live on Google Play",
    tagline:
      "Patient records, assessments, appointments, treatment and billing for a clinic, on Android and the web.",
    gradient: "#2dd4bf, #0b6b63",
    wash: false,
  },
  {
    slug: "igen",
    title: "iGEN Talent Acquisition App",
    status: "Internship product",
    tagline: "A talent acquisition system for a recruitment and placement team, built during my internship.",
    gradient: "#fbbf24, #b4690e",
    wash: true,
  },
  {
    slug: "waste-detection",
    title: "AI Waste Detection and Quantification System",
    status: "YOLOv8 · Semester project",
    tagline: "A computer vision system that finds waste in images and video and measures how much there is.",
    gradient: "#86efac, #2f7a49",
    wash: true,
  },
];

const base = `
@font-face { font-family: Anton; src: url("${file("app/fonts/anton-latin.woff2")}"); }
@font-face { font-family: Bricolage; src: url("${file("app/fonts/bricolage-grotesque-latin.woff2")}"); font-weight: 400 800; }
@font-face { font-family: JBM; src: url("${file("app/fonts/jetbrains-mono-latin.woff2")}"); font-weight: 400 600; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { position: relative; background: #07070a; color: #f3f1ec; font-family: Bricolage, sans-serif; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #ff5a1f; }
.mo { font: 500 22px JBM, monospace; color: #bdb9ae; }
.av { display: flex; align-items: center; gap: 14px; }
.av i { width: 16px; height: 16px; border-radius: 50%; background: #1fa971; box-shadow: 0 0 0 6px #1fa97133; }
`;

const defaultHtml = `<!doctype html><html><head><style>${base}
.glow { position: absolute; right: -120px; top: -60px; width: 760px; height: 760px;
  background: radial-gradient(closest-side, #7c3aed80, #4c1d9530 55%, #0000); filter: blur(10px); }
.me { position: absolute; right: 90px; bottom: 0; height: 600px;
  -webkit-mask-image: linear-gradient(#000 80%, #0000 99%); }
.txt { position: absolute; left: 80px; top: 92px; width: 700px; }
h1 { margin-top: 34px; font: 400 104px/0.95 Anton, sans-serif; text-transform: uppercase; }
.role { margin-top: 22px; font-size: 34px; color: #bdb9ae; }
.hl { margin-top: 46px; font-weight: 800; font-size: 46px; letter-spacing: -0.03em; }
.hl em { white-space: nowrap; font-style: normal; color: #ff8a63; }
</style></head><body>
<div class="glow"></div>
<img class="me" src="${file("public/images/me-800.webp")}" alt="">
<div class="txt">
  <p class="mo av"><i></i>${PERSON.status.replace("&", "&amp;")}</p>
  <h1>${PERSON.name}</h1>
  <p class="role">${PERSON.role}</p>
  <p class="hl">${PERSON.headline[0]} <em>${PERSON.headline[1]}</em></p>
</div>
<div class="bar"></div>
</body></html>`;

const studyHtml = (s) => `<!doctype html><html><head><style>${base}
.poster { position: absolute; inset: 0 0 14px; background: linear-gradient(160deg, ${s.gradient}); }
.poster::before { content: ""; position: absolute; inset: 0; background: ${s.wash ? "linear-gradient(#0008, #0004)" : "none"}; }
.poster::after { content: ""; position: absolute; inset: 0; background: linear-gradient(#0000 10%, #000b); }
.txt { position: absolute; inset: 64px 80px 70px; z-index: 1; display: flex; flex-direction: column; }
.bd { align-self: flex-start; background: #fff; color: #14141a; border-radius: 99px; padding: 8px 22px; font-weight: 700; font-size: 24px; }
.mo { margin-top: auto; padding-top: 24px; color: #ffffffcc; }
h1.long { font-size: 72px; max-width: 20ch; }
h1 { margin-top: 14px; font: 400 96px/0.95 Anton, sans-serif; text-transform: uppercase; max-width: 15ch; }
.tag { margin-top: 22px; font-size: 30px; line-height: 1.35; color: #ffffffe6; max-width: 900px; }
.by { position: absolute; right: 80px; top: 72px; z-index: 1; font: 500 22px JBM, monospace; color: #ffffffd9; }
</style></head><body>
<div class="poster"></div>
<p class="by">${PERSON.name}</p>
<div class="txt">
  <span class="bd">${s.status}</span>
  <p class="mo">Case study</p>
  <h1${s.title.length > 30 ? ' class="long"' : ""}>${s.title}</h1>
  <p class="tag">${s.tagline}</p>
</div>
<div class="bar"></div>
</body></html>`;

const jobs = [
  { name: "default", html: defaultHtml },
  ...STUDIES.map((s) => ({ name: s.slug, html: studyHtml(s) })),
];
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const job of jobs) {
    const src = join(tmp, `${job.name}.html`);
    writeFileSync(src, job.html);
    await page.goto(pathToFileURL(src).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `public/og/${job.name}.png` });
    console.log(`public/og/${job.name}.png`);
  }
} finally {
  await browser.close();
}
