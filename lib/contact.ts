import type { ContactInput } from "./validators";

/** Limits from the brief (section 10). Kept here so the form can use them without loading zod. */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  message: { min: 10, max: 2000 },
} as const;

export const WEB3FORMS_URL = "https://api.web3forms.com/submit";

/** Anything faster than this from page load to submit is treated as a bot. */
export const MIN_FILL_MS = 3000;

export type SendResult = "sent" | "error";

/**
 * Posts a message to Web3Forms from the browser (no server of our own). The access key is
 * public by design. Resolves "error" on any failure, including a 15s timeout.
 */
export async function sendMessage(
  data: ContactInput,
  opts: { key: string; subject: string; fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<SendResult> {
  const { key, subject, fetchImpl = fetch, timeoutMs = 15000 } = opts;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    const res = await fetchImpl(WEB3FORMS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject: `${subject} ${data.name}`,
        from_name: data.name,
        name: data.name,
        email: data.email,
        message: data.message,
        botcheck: false,
      }),
      signal: abort.signal,
    });
    const json = (await res.json().catch(() => null)) as { success?: boolean } | null;
    return res.ok && json?.success ? "sent" : "error";
  } catch {
    return "error";
  } finally {
    clearTimeout(timer);
  }
}

/** A mailto: link with the message filled in, for the fallback paths. */
export function mailtoHref(to: string, data: Partial<ContactInput>, subject: string): string {
  const params = new URLSearchParams();
  params.set("subject", `${subject} ${data.name ?? ""}`.trim());
  const body = [
    data.message ?? "",
    "",
    data.name ? `${data.name}${data.email ? ` <${data.email}>` : ""}` : "",
  ]
    .join("\n")
    .trim();
  if (body) params.set("body", body);
  // URLSearchParams encodes spaces as "+", which mail apps show literally: use %20.
  return `mailto:${to}?${params.toString().replace(/\+/g, "%20")}`;
}

/** True when a submission looks automated: honeypot filled, or sent implausibly fast. */
export function looksLikeBot(honeypot: string, startedAt: number, now: number): boolean {
  return honeypot.trim() !== "" || now - startedAt < MIN_FILL_MS;
}
