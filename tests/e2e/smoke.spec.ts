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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("I build apps that ship.");
  await expect(page.getByRole("img", { name: /Deepaksriram K/ })).toBeVisible();

  // Vinaa is a plain card; the other three open the quick view.
  await expect(page.locator(".pc.static")).toHaveText(/Vinaa/);
  await expect(page.locator("button.pc")).toHaveCount(3);

  await page.locator("button.pc", { hasText: "SAAI Clinic" }).click();
  const dialog = page.locator("#dlg");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "SAAI Clinic" })).toBeVisible();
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
    for (const h of ["At a glance", "Problem", "Goals", "Solution", "Architecture", "Key features"])
      await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
    // Unwritten sections and dev-only placeholders never reach the production build.
    await expect(page.locator(".cs-todo, .cs-draft")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 2, name: "Challenges" })).toHaveCount(0);
    // Contents: a desktop-only list that jumps to each section.
    const toc = page.getByRole("navigation", { name: "On this page" });
    await toc.getByRole("link", { name: "Architecture" }).click();
    await expect(page).toHaveURL(/#architecture$/);
    await expect(toc.getByRole("link", { name: "Architecture" })).toHaveAttribute("aria-current", "true");
    const more = page.getByRole("navigation", { name: "More case studies" });
    await expect(more.getByRole("link")).toHaveCount(2);
    await more.getByRole("link", { name: /Next project/ }).click();
    await expect(page).toHaveURL(/\/work\/igen$/);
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
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
  });

  test("sitemap, robots, manifest and icons are served", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/work/saai-clinic", "/work/igen", "/work/waste-detection", "/resume"])
      expect(sitemap).toContain(`${p}</loc>`);
    expect(sitemap).not.toContain("/work/vinaa");
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest.icons).toHaveLength(3);
    for (const p of ["/favicon.ico", "/icons/icon-512.png", "/og/default.png", "/og/igen.png"])
      expect((await request.get(p)).status(), p).toBe(200);
  });
});
