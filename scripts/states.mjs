import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// Screenshots interactive states (dialogs, palette, map hover) into compare/. Run after a build.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srv = spawn(process.execPath, [`${root}/scripts/serve-out.mjs`, "4321"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch({ channel: "msedge" });
const out = `${root}/compare`;
for (const [w, h] of [
  [1280, 800],
  [390, 844],
]) {
  for (const theme of ["light", "dark"]) {
    const p = await (
      await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme, reducedMotion: "reduce" })
    ).newPage();
    // Dark is the default whatever the system says, so pick the theme the way the toggle does.
    await p.context().addInitScript((t) => localStorage.setItem("th", t), theme);
    await p.goto("http://localhost:4321/");
    await p.evaluate(() => document.fonts.ready);
    await p.locator("button.pc", { hasText: "iGEN" }).click();
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/state-${theme}-${w}-dialog-igen.png` });
    await p.keyboard.press("Escape");
    await p.locator("button.pc", { hasText: "Waste" }).click();
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/state-${theme}-${w}-dialog-waste.png` });
    await p.keyboard.press("Escape");
    await p.keyboard.press("Control+k");
    await p.keyboard.type("sa");
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/state-${theme}-${w}-palette.png` });
    await p.keyboard.press("Escape");
    if (w === 1280) {
      await p.locator("#skills").scrollIntoViewIfNeeded();
      await p.getByRole("img", { name: /^Node\.js/ }).hover();
      await p.waitForTimeout(300);
      await p.locator("#skills .mm").screenshot({ path: `${out}/state-${theme}-${w}-map-hover.png` });
    }
  }
}
await b.close();
srv.kill();
