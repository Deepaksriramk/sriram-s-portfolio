// Full-page screenshots of the case studies, resume and 404 in both themes.
// Usage: npm run build && node scripts/page-shots.mjs   → compare/pages/<page>-<width>-<theme>.png
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";

const PORT = 4332;
const PAGES = {
  saai: "/work/saai-clinic",
  igen: "/work/igen",
  waste: "/work/waste-detection",
  resume: "/resume",
  404: "/missing",
};
const WIDTHS = (process.env.WIDTHS ?? "1280,390").split(",").map(Number);
const THEMES = (process.env.THEMES ?? "dark,light").split(",");
mkdirSync("compare/pages", { recursive: true });

const server = spawn(process.execPath, ["scripts/serve-out.mjs", String(PORT)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : undefined });
try {
  for (const theme of THEMES)
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      await ctx.addInitScript((t) => {
        localStorage.setItem("th", t);
        sessionStorage.setItem("seen", "1");
      }, theme);
      const page = await ctx.newPage();
      for (const [name, path] of Object.entries(PAGES)) {
        await page.goto(`http://localhost:${PORT}${path}`);
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `compare/pages/${name}-${width}-${theme}.png`, fullPage: true });
      }
      console.log(`${width} ${theme}: ${Object.keys(PAGES).join(", ")}`);
      await ctx.close();
    }
} finally {
  await browser.close();
  server.kill();
}
