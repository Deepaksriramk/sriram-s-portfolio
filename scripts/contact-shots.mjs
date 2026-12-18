// Screenshots of the contact section (empty, with errors) in one theme.
// Usage: node scripts/contact-shots.mjs [baseUrl] [theme]  → compare/contact/<width>-<theme>-<state>.png
// baseUrl defaults to the dev server (http://localhost:3000).
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const THEME = process.argv[3] ?? "dark";
mkdirSync("compare/contact", { recursive: true });

const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : undefined });
try {
  for (const width of [1280, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await ctx.addInitScript((t) => {
      localStorage.setItem("th", t);
      sessionStorage.setItem("seen", "1");
    }, THEME);
    const page = await ctx.newPage();
    await page.goto(`${BASE}/#contact`, { timeout: 120000 });
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() =>
      document.querySelectorAll(".hd").forEach((e) => (e.style.visibility = "hidden")),
    );
    const section = page.locator("#contact");
    await section.screenshot({ path: `compare/contact/${width}-${THEME}-empty.png` });
    await page.getByRole("button", { name: "Send message" }).click();
    await page.getByLabel("Email", { exact: true }).fill("not-an-email");
    await section.screenshot({ path: `compare/contact/${width}-${THEME}-errors.png` });
    console.log(`${width} ${THEME}: empty, errors`);
    await ctx.close();
  }
} finally {
  await browser.close();
}
