// Captures the intro of Appendix A and of the build at the same instants and saves them to
// compare/intro/. Every CSS animation is paused and seeked, so frames are exact, not timed.
// Usage: npm run build && node scripts/intro-frames.mjs
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "compare", "intro");
mkdirSync(dir, { recursive: true });
const srv = spawn(process.execPath, [join(root, "scripts", "serve-out.mjs"), "4323"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 700));

// Seconds: each card, the three hard cuts, the flare sweep and the title tracking in.
const TIMES = [0.5, 1.2, 2.4, 3.8, 4.6, 4.8, 5.0, 5.6, 6.3, 7.5];
const pages = {
  appendix: `file:///${join(root, "reference", "appendix-a.html").replace(/\\/g, "/")}`,
  build: "http://localhost:4323/",
};
const browser = await chromium.launch({ channel: "msedge" });
for (const width of [1280, 390]) {
  for (const [name, url] of Object.entries(pages)) {
    const page = await (
      await browser.newContext({ viewport: { width, height: width > 500 ? 800 : 844 } })
    ).newPage();
    // Freeze timers so the 8s "end intro" timeout cannot fire mid-capture.
    await page.clock.install();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    for (const t of TIMES) {
      await page.evaluate((ms) => {
        for (const a of document.getAnimations()) {
          a.pause();
          a.currentTime = ms;
        }
      }, t * 1000);
      // The grain layer moves randomly per step; hide it so frames compare cleanly.
      await page.addStyleTag({ content: ".gr{visibility:hidden!important}" });
      await page.screenshot({ path: join(dir, `${width}-${String(t).padEnd(3, "0")}-${name}.png`) });
    }
    await page.context().close();
  }
  console.log(`${width}px done`);
}
await browser.close();
srv.kill();
