import { describe, expect, it, vi } from "vitest";
import { contact } from "@/content/profile";
import { FORM_KEY, MIN_FILL_MS, WEB3FORMS_URL, looksLikeBot, mailtoHref, sendMessage } from "@/lib/contact";
import { validateContact } from "@/lib/validators";

const errors = contact.form.errors;
const good = {
  name: "Asha",
  email: "asha@example.com",
  message: "Hello, I’d like to talk about an internship.",
};

describe("contact validation", () => {
  it("accepts a valid message and trims it", () => {
    const r = validateContact({ ...good, name: "  Asha  ", email: " asha@example.com " }, errors);
    expect(r).toEqual({ ok: true, data: good });
  });

  it("rejects each field with its own message", () => {
    const r = validateContact({ name: "A", email: "not-an-email", message: "short" }, errors);
    expect(r).toEqual({
      ok: false,
      errors: { name: errors.name, email: errors.email, message: errors.message },
    });
  });

  it("enforces the length limits (name 2–80, message 10–2000)", () => {
    expect(validateContact({ ...good, name: "x".repeat(81) }, errors).ok).toBe(false);
    expect(validateContact({ ...good, name: "xy" }, errors).ok).toBe(true);
    expect(validateContact({ ...good, message: "x".repeat(2001) }, errors).ok).toBe(false);
    expect(validateContact({ ...good, message: "x".repeat(10) }, errors).ok).toBe(true);
    // Whitespace alone doesn't count.
    expect(validateContact({ ...good, message: " ".repeat(20) }, errors).ok).toBe(false);
  });
});

describe("sending to Web3Forms", () => {
  it("always has an access key, so the form never falls back to the mail app by mistake", () => {
    expect(FORM_KEY).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  const json = (body: unknown, ok = true) =>
    vi.fn(async () => ({ ok, json: async () => body }) as unknown as Response);

  it("posts the message with the access key and reports success", async () => {
    const fetchImpl = json({ success: true });
    const r = await sendMessage(good, { key: "k-123", subject: "Portfolio message from", fetchImpl });
    expect(r).toBe("sent");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(WEB3FORMS_URL);
    expect(init.method).toBe("POST");
    // FormData and no custom headers, as in Web3Forms' own snippet (no CORS preflight).
    expect(init.headers).toBeUndefined();
    expect(init.body).toBeInstanceOf(FormData);
    expect(Object.fromEntries(init.body as FormData)).toMatchObject({
      access_key: "k-123",
      subject: "Portfolio message from Asha",
      name: "Asha",
      email: "asha@example.com",
      message: good.message,
    });
    expect((init.body as FormData).has("botcheck")).toBe(false);
  });

  it("reports an error when the service says no, fails or times out", async () => {
    const opts = { key: "k", subject: "s" };
    expect(await sendMessage(good, { ...opts, fetchImpl: json({ success: false }) })).toBe("error");
    expect(await sendMessage(good, { ...opts, fetchImpl: json({ success: true }, false) })).toBe("error");
    const offline = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(await sendMessage(good, { ...opts, fetchImpl: offline })).toBe("error");
    const hangs = vi.fn(
      (_: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) =>
          init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))),
        ),
    );
    expect(await sendMessage(good, { ...opts, fetchImpl: hangs, timeoutMs: 20 })).toBe("error");
  });
});

describe("fallbacks and spam checks", () => {
  it("builds a mailto link with the message filled in", () => {
    const href = mailtoHref("me@example.com", good, "Portfolio message from");
    expect(href.startsWith("mailto:me@example.com?")).toBe(true);
    const params = new URLSearchParams(href.split("?")[1]);
    expect(params.get("subject")).toBe("Portfolio message from Asha");
    expect(params.get("body")).toContain(good.message);
    expect(params.get("body")).toContain("Asha <asha@example.com>");
    expect(href).not.toContain("+");
  });

  it("flags a filled honeypot or a too-fast submit", () => {
    expect(looksLikeBot("", 0, MIN_FILL_MS + 1)).toBe(false);
    expect(looksLikeBot("http://spam", 0, MIN_FILL_MS + 1)).toBe(true);
    expect(looksLikeBot("", 0, MIN_FILL_MS - 1)).toBe(true);
  });
});
