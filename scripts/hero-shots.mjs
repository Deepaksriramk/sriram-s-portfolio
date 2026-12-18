// Screenshots the built hero (with the photo) at several widths in both themes.
// Usage: npm run build && node scripts/hero-shots.mjs   → compare/hero/<width>-<theme>.png
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";

const PORT = 4331;
const WIDTHS = [1826, 1280, 1024, 768, 390];
const THEMES = ["light", "dark"];
mkdirSync("compare/hero", { recursive: true });

const server = spawn(process.execPath, ["scripts/serve-out.mjs", String(PORT)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : undefined });
try {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      await ctx.addInitScript((t) => {
        localStorage.setItem("th", t);
        sessionStorage.setItem("seen", "1");
      }, theme);
      const page = await ctx.newPage();
      await page.goto(`http://localhost:${PORT}/`);
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      const box = await page.locator(".hero-photo img").boundingBox();
      await page.screenshot({ path: `compare/hero/${width}-${theme}.png` });
      console.log(
        `${width} ${theme}: photo ${box ? `${Math.round(box.width)}×${Math.round(box.height)} at x=${Math.round(box.x)},y=${Math.round(box.y)}` : "not visible"}`,
      );
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}
