// Screenshots Appendix A (reference/appendix-a.html) and the built site (out/) side by side,
// at the widths and themes the brief asks for, using the installed Microsoft Edge.
// Usage: npm run build && node scripts/compare.mjs   → writes PNGs to compare/
import { createServer } from "node:http";
import { mkdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");
const shots = join(root, "compare");
mkdirSync(join(shots, "parts"), { recursive: true });

const PARTS = {
  hero: "#home",
  grid: ".pgrid",
  skills: "#skills",
  proof: "#proof",
  contactHead: "#contact h2",
  contactCta: "#contact .cta",
};

const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".svg": "image/svg+xml",
};
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let file = url === "/appendix-a" ? join(root, "reference", "appendix-a.html") : join(outDir, url);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file) && existsSync(file + ".html")) file += ".html";
  if (!existsSync(file)) return res.writeHead(404).end();
  res
    .writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" })
    .end(readFileSync(file));
});
await new Promise((r) => server.listen(4319, r));

const browser = await chromium.launch({ channel: "msedge" });
const widths = (process.env.WIDTHS ?? "1280,768,390").split(",").map(Number);
const themes = (process.env.THEMES ?? "light,dark").split(",");
for (const theme of themes) {
  for (const width of widths) {
    for (const [name, path] of [
      ["appendix", "/appendix-a"],
      ["build", "/"],
    ]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      // Dark is the default whatever the system says, so pick the theme the way the toggle does.
      await ctx.addInitScript((t) => localStorage.setItem("th", t), theme);
      const page = await ctx.newPage();
      await page.goto(`http://localhost:4319${path}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(shots, `${theme}-${width}-${name}.png`), fullPage: true });
      // Sections that must match Appendix A exactly, captured on their own for pixel diffs.
      // Fixed overlays (header, progress bar, skip link) are hidden: they differ on purpose and
      // get painted into captures of elements taller than the window.
      await page.addStyleTag({ content: ".hd,.prog,.skip-link,#nav{visibility:hidden!important}" });
      for (const [part, sel] of Object.entries(PARTS)) {
        await page
          .locator(sel)
          .first()
          .screenshot({ path: join(shots, "parts", `${theme}-${width}-${part}-${name}.png`) });
      }
      await ctx.close();
    }
    console.log(`${theme} ${width}px done`);
  }
}
await browser.close();
server.close();
