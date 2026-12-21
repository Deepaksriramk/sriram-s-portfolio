import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 900 } });

test("intro plays once per session and can be skipped", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator("#intro");
  await expect(intro).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-intro", "play");
  // Skip is the first thing in the tab order.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Skip intro" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
  await expect(intro).toBeHidden();
  // The hero entrance runs after the intro.
  await expect(page.locator(".hero h1")).toHaveClass(/\bin\b/);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-intro", "skip");
  await expect(intro).toBeHidden();
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("skips the intro entirely", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#intro")).toBeHidden();
  });
});

test("home page: hero, project dialog, palette, theme and skills map", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("seen", "1"));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Deepaksriram K");
  await expect(page.locator(".ht-role")).toHaveText("Software developer");
  await expect(page.locator(".ht-line")).toHaveText("I build apps that solve real problems.");
  await expect(page.locator(".ht .lead")).toHaveText(/^3\+ applications live in production\./);
  await expect(page.getByRole("img", { name: /Deepaksriram K/ })).toBeVisible();

  // All four open the quick view. Vinaa has no case study: its links go to Google Play.
  await expect(page.locator("button.pc")).toHaveCount(4);
  const dialog = page.locator("#dlg");
  await page.locator("button.pc", { hasText: "Vinaa" }).click();
  await expect(dialog.getByRole("heading", { name: "Vinaa" })).toBeVisible();
  for (const name of [/^Live on Google Play/, /^View on Google Play/]) {
    const link = dialog.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", /^https:\/\/play\.google\.com\/.*com\.greenink\.vinaa$/);
    await expect(link).toHaveAttribute("target", "_blank");
  }
  await expect(dialog.getByRole("link", { name: /case study/ })).toHaveCount(0);
  await expect(dialog.locator("img")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page.locator("button.pc", { hasText: "SAAI Clinic" }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "SAAI Clinic" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: /^Live on Google Play/ })).toHaveAttribute(
    "href",
    /com\.saai\.physiotherapy$/,
  );
  await expect(dialog.getByRole("link", { name: /full case study/ })).toHaveAttribute(
    "href",
    "/work/saai-clinic",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  // Command palette: Ctrl+K, fuzzy search, Enter navigates.
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill("skils");
  await expect(page.getByRole("option").first()).toHaveText(/Skills/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#skills$/);

  // Theme toggle flips the stored theme.
  const before = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", before ?? "");

  // Focusing a station highlights the projects that used it.
  await page.getByRole("img", { name: /^React, used in/ }).focus();
  await expect(page.locator("svg.sv")).toHaveClass(/hl/);
  await expect(page.locator(".sv .ic.on")).toHaveCount(2);
});

test.describe("case studies, resume and 404", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem("seen", "1"));
  });

  test("the quick view opens the full case study", async ({ page }) => {
    await page.goto("/");
    await page.locator("button.pc", { hasText: "iGEN" }).click();
    await page
      .locator("#dlg")
      .getByRole("link", { name: /full case study/ })
      .click();
    await expect(page).toHaveURL(/\/work\/igen$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("iGEN Talent Acquisition App");
    // Leaving the page through the dialog link must release the scroll lock.
    await expect(page.locator("body")).not.toHaveClass(/\bns\b/);
  });

  test("a case study has the template, links and previous / next", async ({ page }) => {
    await page.goto("/work/saai-clinic");
    await expect(page).toHaveTitle(/SAAI Physiotherapy Clinic/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("SAAI Physiotherapy Clinic");
    await expect(page.getByRole("link", { name: /Google Play/ })).toHaveAttribute(
      "href",
      /play\.google\.com\/store\/apps\/details\?id=com\.saai\.physiotherapy/,
    );
    for (const h of [
      "At a glance",
      "Problem",
      "Goals",
      "Solution",
      "Architecture",
      "Key features",
      "Challenges",
      "Results",
      "What I learned",
    ])
      await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
    // Dev-only placeholders never reach the production build.
    await expect(page.locator(".cs-todo, .cs-draft")).toHaveCount(0);
    // Contents: a desktop-only list that jumps to each section.
    const toc = page.getByRole("navigation", { name: "On this page" });
    await toc.getByRole("link", { name: "Architecture" }).click();
    await expect(page).toHaveURL(/#architecture$/);
    await expect(toc.getByRole("link", { name: "Architecture" })).toHaveAttribute("aria-current", "true");
    const more = page.getByRole("navigation", { name: "More case studies" });
    await expect(more.getByRole("link")).toHaveCount(2);
    await more.getByRole("link", { name: /Next project/ }).click();
    await expect(page).toHaveURL(/\/work\/igen$/);
    // Sections that are not written yet are left out.
    await expect(page.getByRole("heading", { level: 2, name: "Key features" })).toBeVisible();
    await expect(page.locator("#challenges, #learned, #screenshots, .cs-todo, .cs-draft")).toHaveCount(0);
  });

  test("Vinaa has no case study page", async ({ page }) => {
    const res = await page.goto("/work/vinaa");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("final cut.");
    await page.getByRole("link", { name: "Back to home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("resume page: PDF download, print button and no phone number", async ({ page }) => {
    await page.goto("/resume");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Deepaksriram K");
    await expect(page.getByRole("link", { name: "Download PDF" })).toHaveAttribute("href", "/resume.pdf");
    await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
    await expect(page.locator("main")).not.toContainText("9345062293");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".hd")).toBeHidden();
    await expect(page.getByRole("link", { name: "Download PDF" })).toBeHidden();
  });
});

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(() => sessionStorage.setItem("seen", "1"));
    await page.goto("/#contact");
  });

  test("shows an error per field and focuses the first one", async ({ page }) => {
    await page.getByRole("button", { name: "Send message" }).click();
    const name = page.getByLabel("Name", { exact: true });
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(".cf-err")).toHaveCount(3);
    // Errors clear as the visitor fixes them.
    await name.fill("Asha");
    await expect(page.locator(".cf-err")).toHaveCount(2);
  });

  test("without a Web3Forms key, it hands the message to the email app", async ({ page }) => {
    await page.getByLabel("Name", { exact: true }).fill("Asha");
    await page.getByLabel("Email", { exact: true }).fill("asha@example.com");
    await page
      .getByLabel("Message", { exact: true })
      .fill("Hello, I would like to talk about an internship.");
    await page.clock.fastForward(4000);
    await page.getByRole("button", { name: "Send message" }).click();
    const status = page.getByRole("status");
    await expect(status).toContainText("email app should open");
    const href = await status.getByRole("link").getAttribute("href");
    expect(href).toMatch(
      /^mailto:sriram934596@gmail\.com\?subject=Portfolio%20message%20from%20Asha&body=Hello/,
    );
  });

  test("a filled honeypot looks like success but sends nothing", async ({ page }) => {
    await page.getByLabel("Name", { exact: true }).fill("Bot");
    await page.getByLabel("Email", { exact: true }).fill("bot@example.com");
    await page.getByLabel("Message", { exact: true }).fill("Buy cheap things at my website now.");
    await page.locator("#cf-botcheck").fill("http://spam.example", { force: true });
    await page.clock.fastForward(4000);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toHaveText(/message was sent/);
    await expect(page.getByRole("status").getByRole("link")).toHaveCount(0);
  });
});

test.describe("SEO, security and accessibility basics", () => {
  const pages = ["/", "/work/saai-clinic", "/work/igen", "/work/waste-detection", "/resume", "/missing"];

  test("no page breaks its Content Security Policy, and each has one h1", async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem("seen", "1");
      const w = window as unknown as { __csp: string[] };
      w.__csp = [];
      document.addEventListener("securitypolicyviolation", (e) =>
        w.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
      );
    });
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()));
    for (const path of pages) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      // The strict per-page policy is present, with a hash per inline script.
      const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
      expect(policy, path).toMatch(/^script-src 'self'( 'sha256-[A-Za-z0-9+/=]+')+;/);
      expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp), path).toEqual([]);
      await expect(page.locator("h1"), path).toHaveCount(1);
    }
    expect(errors).toEqual([]);
  });

  test("the host headers are applied", async ({ request }) => {
    const res = await request.get("/");
    expect(res.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  });

  test("share cards, canonical URLs and structured data", async ({ page }) => {
    await page.goto("/work/igen");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/work\/igen$/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/igen\.png$/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/default\.png$/);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld).toMatchObject({ "@type": "Person", name: "Deepaksriram K" });
    expect(ld.sameAs).toContain("https://github.com/Deepaksriramk");
    await expect(page.locator('link[rel="icon"][type="image/png"]')).toHaveCount(1);
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
    const fonts = page.locator('link[rel="preload"][as="font"]');
    await expect(fonts).toHaveCount(3);
    for (const link of await fonts.all())
      expect((await page.request.get((await link.getAttribute("href")) ?? "")).status()).toBe(200);
  });

  test("sitemap, robots, manifest and icons are served", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/work/saai-clinic", "/work/igen", "/work/waste-detection", "/resume"])
      expect(sitemap).toContain(`${p}</loc>`);
    expect(sitemap).not.toContain("/work/vinaa");
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest.icons).toHaveLength(3);
    for (const p of [
      "/favicon.ico",
      "/apple-icon.png",
      "/icons/icon-192.png",
      "/icons/icon-512.png",
      "/og/default.png",
      "/og/igen.png",
    ])
      expect((await request.get(p)).status(), p).toBe(200);
  });
});

test("no page scrolls sideways, from 320 to 1920px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/work/saai-clinic", "/resume", "/missing"]) {
    await page.goto(path);
    for (const width of [320, 390, 480, 760, 900, 1100, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${path} at ${width}px`).toBe(0);
    }
  }
});

test("on phones the photo is the hero background, and the text starts at the hip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const size of [
    { width: 360, height: 640 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/");
    const at = await page.evaluate(() => {
      const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
      const photo = box(".hero-photo img");
      return {
        menu: box(".hd").bottom,
        photoTop: photo.top,
        middle: photo.left + photo.width / 2,
        hem: photo.top + photo.height / 2, // jacket hem: halfway down the picture
        text: box(".ht .av").top,
        background: [box(".hero-photo").left, box(".hero-photo").width],
      };
    });
    expect(at.photoTop).toBeGreaterThanOrEqual(at.menu - 2);
    expect(at.text).toBeGreaterThanOrEqual(at.hem - 11); // 10px above the hem, plus rounding
    expect(Math.abs(at.middle - size.width / 2)).toBeLessThan(1);
    expect(at.background).toEqual([0, size.width]);
  }
  // Above that width the photo is back in the flow, next to or under the text.
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator(".hero-photo")).toHaveCSS("position", "relative");
});

test("the Skills link shows the whole map on a laptop screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const size of [
    { width: 1280, height: 720 },
    { width: 1366, height: 768 },
    { width: 1826, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/resume");
    await page.goto("/#skills");
    // The highest label clears the fixed header and the lowest one clears the window's bottom edge.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const boxes = [...document.querySelectorAll(".sv text")].map((t) => t.getBoundingClientRect());
          const header = document.querySelector(".hd")!.getBoundingClientRect().bottom;
          return (
            Math.min(...boxes.map((b) => b.top)) > header &&
            Math.max(...boxes.map((b) => b.bottom)) < innerHeight
          );
        }),
      )
      .toBe(true);
  }
});

test.describe("motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem("seen", "1");
      // Count the posters that travel.
      const w = window as unknown as { __moves: number };
      w.__moves = 0;
      new MutationObserver((list) => {
        for (const m of list)
          for (const n of m.addedNodes) if (n instanceof HTMLElement && n.className === "fly") w.__moves++;
      }).observe(document, { childList: true, subtree: true });
    });
  });
  const moves = (page: import("@playwright/test").Page) =>
    page.evaluate(() => (window as unknown as { __moves: number }).__moves);
  /** The poster has landed: nothing is left over the page, and the real header shows. */
  const landed = async (page: import("@playwright/test").Page, header?: string) => {
    await expect(page.locator(".fly, .fly-v")).toHaveCount(0);
    if (header) await expect(page.locator(header)).toHaveCSS("opacity", "1");
  };

  test("the poster travels to the quick view, back, to the case study and the next project", async ({
    page,
  }) => {
    await page.goto("/");
    const card = page.locator("button.pc", { hasText: "SAAI Clinic" });
    await card.scrollIntoViewIfNeeded();
    await card.evaluate((el) => {
      // Playwright scrolls to the card itself before it clicks: do that at once, not smoothly,
      // and note where the page is at the moment of the click.
      document.documentElement.style.scrollBehavior = "auto";
      el.addEventListener("click", () => (document.body.dataset.at = String(scrollY)), { capture: true });
    });
    await card.click();
    await expect(page.locator("#dlg")).toBeVisible();
    await landed(page, ".dh");
    // Centred over the page, which has not moved.
    await expect(page.locator(".dh")).toBeInViewport({ ratio: 1 });
    const [now, at] = await page.evaluate(() => [scrollY, Number(document.body.dataset.at)]);
    expect(at).toBeGreaterThan(0);
    expect(now).toBe(at);
    await page.evaluate(() => (document.documentElement.style.scrollBehavior = ""));
    expect(await moves(page)).toBe(1);

    // Closing sends it back to the card, which gets the focus back.
    await page.locator("#dlg .x").click();
    await expect(page.locator("#dlg")).toBeHidden();
    await expect(card).toBeFocused();
    await expect(page.locator("body")).not.toHaveClass(/\bns\b/);
    await landed(page);
    expect(await moves(page)).toBe(2);

    // Opening again and leaving at once works too.
    await card.click();
    await page.getByRole("link", { name: /full case study/ }).click();
    await expect(page).toHaveURL(/\/work\/saai-clinic$/);
    await landed(page, ".cs-hero");
    expect(await moves(page)).toBe(4);
    await expect(page.locator("body")).not.toHaveClass(/\bns\b/);

    await page.getByRole("link", { name: /Next project/ }).click();
    await expect(page).toHaveURL(/\/work\/igen$/);
    await landed(page, ".cs-hero");
    expect(await moves(page)).toBe(5);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    // No home page section stays highlighted in the menu on another page.
    await expect(page.locator("#nav a.on")).toHaveCount(0);

    // No poster to carry on the way back: the pages just fade.
    await page.getByRole("link", { name: /All work/ }).click();
    await expect(page).toHaveURL(/\/#work$/);
    await landed(page);
    await expect(page.locator("#work")).toBeInViewport();
    expect(await moves(page)).toBe(5);
  });

  test("every link preload finds its route data", async ({ page }) => {
    const missing: string[] = [];
    page.on("response", (r) => {
      if (r.status() >= 400) missing.push(r.url());
    });
    await page.goto("/work/igen");
    await page.locator(".cs-pn").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    await page.goto("/");
    await page.locator("#skills").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    expect(missing).toEqual([]);
  });

  test("name reveal and poster tilt", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Deepaksriram K" })).toBeVisible();
    await expect(page.locator("h1 span").last()).toHaveCSS("opacity", "1");
    const card = page.locator("button.pc").first();
    await card.hover({ position: { x: 20, y: 30 } });
    await expect(card).toHaveAttribute("style", /--ry: ?-/);
  });

  test("the trains set off on scroll, and project stops open their case study", async ({ page }) => {
    await page.goto("/");
    const map = page.locator("svg.sv");
    await expect(map).not.toHaveClass(/\bride\b/);
    await map.scrollIntoViewIfNeeded();
    await expect(map).toHaveClass(/\bride\b/);
    // The first train is moving along its line.
    const x = () =>
      page
        .locator(".sv .tr")
        .first()
        .evaluate((t: SVGCircleElement) => t.getBoundingClientRect().x);
    const before = await x();
    await expect.poll(x).not.toBe(before);
    // Three stops are links. Vinaa has no case study, so it is not one of them.
    await expect(page.locator(".sv a")).toHaveCount(3);
    await expect(page.locator(".sv a", { hasText: "Vinaa" })).toHaveCount(0);
    // Both the stop and its name can be clicked, on every linked stop. (Not the middle of the
    // link's box: names are slanted, so that point is empty map.)
    const stop = (name: string) => page.getByRole("link", { name: `${name}: open case study` });
    for (const name of ["iGEN", "SAAI Clinic", "Waste Detection"]) {
      await stop(name).locator(".pp").click({ trial: true });
      await stop(name).locator("text").click({ trial: true });
    }
    await stop("SAAI Clinic").locator(".pp").click();
    await expect(page).toHaveURL(/\/work\/saai-clinic$/);
    await page.goBack();
    await stop("iGEN").locator("text").click();
    await expect(page).toHaveURL(/\/work\/igen$/);
  });

  test("the end credits roll in view and can be paused", async ({ page }) => {
    await page.goto("/");
    const credits = page.locator(".cr");
    await expect(credits).toHaveAttribute("data-state", "idle");
    await credits.scrollIntoViewIfNeeded();
    await expect(credits).toHaveAttribute("data-state", "playing");
    await page.getByRole("button", { name: "Pause credits" }).click();
    await expect(credits).toHaveAttribute("data-state", "paused");
    await page.getByRole("button", { name: "Play credits" }).click();
    // Jump to the end: they rest there, and can be replayed.
    await page.locator(".cr dl").evaluate((dl) => dl.getAnimations()[0]!.finish());
    await page.getByRole("button", { name: "Replay credits" }).click();
    await expect(credits).toHaveAttribute("data-state", "playing");
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });
    test("shows everything without animating", async ({ page }) => {
      await page.goto("/");
      await page.locator("button.pc", { hasText: "SAAI Clinic" }).click();
      await expect(page.locator("#dlg")).toBeVisible();
      expect(await moves(page)).toBe(0);
      await page.keyboard.press("Escape");
      await page.locator("svg.sv").scrollIntoViewIfNeeded();
      await expect(page.locator(".sv .tr").first()).toBeHidden();
      await page.locator(".cr").scrollIntoViewIfNeeded();
      for (const text of ["Deepaksriram K", "An internship"])
        await expect(page.locator(".cr").getByText(text)).toBeVisible();
      await expect(page.locator(".cr-btn")).toBeHidden();
    });
  });
});
