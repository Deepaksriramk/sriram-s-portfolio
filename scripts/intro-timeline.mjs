// Logs, in real time, which intro card is visible every frame for Appendix A, the build and
// (with the "dev" argument) a running dev server on :3000. Usage: node scripts/intro-timeline.mjs [dev]
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";
const srv = spawn(process.execPath, ["scripts/serve-out.mjs", "4324"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 700));
const targets = {
  appendix: "file:///E:/portfolio/sriram's-portfolio/reference/appendix-a.html",
  build: "http://localhost:4324/",
};
if (process.argv[2] === "dev") targets.dev = "http://localhost:3000/";
const b = await chromium.launch({ channel: "msedge" });
for (const [name, url] of Object.entries(targets)) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await p.addInitScript(() => {
    const t0 = performance.now();
    const log = [];
    window.__log = log;
    let last = "";
    const tick = () => {
      const it = document.getElementById("intro");
      let state = "-";
      if (it) {
        const cs = getComputedStyle(it);
        if (cs.display === "none" || +cs.opacity < 0.05) state = "GONE";
        else {
          const cards = [...it.querySelectorAll(".cd")];
          const vis = cards.map((c, i) => (+getComputedStyle(c).opacity > 0.5 ? i + 1 : 0)).filter(Boolean);
          state = vis.length ? "card" + vis.join("+") : "black";
          if (+cs.opacity < 0.95) state += "(fading)";
        }
      }
      if (state !== last) {
        log.push(`${((performance.now() - t0) / 1000).toFixed(2)}s ${state}`);
        last = state;
      }
      if (performance.now() - t0 < 10000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await p.goto(url, { waitUntil: "commit" });
  await p.waitForTimeout(10500);
  console.log(name.padEnd(9), (await p.evaluate(() => window.__log)).join(" | "));
  await p.context().close();
}
await b.close();
srv.kill();
