"use client";

import { useEffect, useRef, useState } from "react";
import { contact, profile } from "@/content/profile";
import { CONTACT_LIMITS, looksLikeBot, mailtoHref, sendMessage } from "@/lib/contact";
import type { ContactInput } from "@/lib/validators";

type Field = keyof ContactInput;
type Status = "idle" | "sending" | "sent" | "error" | "mailto";

const t = contact.form;
const KEY = process.env.NEXT_PUBLIC_FORM_KEY ?? "";

// The validator (zod, about 24KB) loads when someone first uses the form, not with the page.
const loadValidators = () => import("@/lib/validators");

const FIELDS: Field[] = ["name", "email", "message"];

/**
 * Contact form, posted from the browser to Web3Forms. Without an access key (or if sending
 * fails) it falls back to the visitor's email app. Spam protection: a hidden honeypot field,
 * a minimum fill time and Web3Forms' own filter. Nothing is stored on this site.
 */
export function ContactForm() {
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [mailto, setMailto] = useState("");
  const validate = useRef<Awaited<ReturnType<typeof loadValidators>>["validateContact"] | null>(null);
  const startedAt = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const update = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // After the first submit attempt, errors update as the visitor types.
    if (touched && validate.current) {
      const result = validate.current(next, t.errors);
      setErrors(result.ok ? {} : result.errors);
    }
    if (status === "sent" || status === "error" || status === "mailto") setStatus("idle");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    setTouched(true);
    try {
      validate.current ??= (await loadValidators()).validateContact;
    } catch {
      // Offline, or an old page after a new deploy: offer the email link instead.
      setStatus("error");
      return;
    }
    const result = validate.current(values, t.errors);
    if (!result.ok) {
      setErrors(result.errors);
      const first = FIELDS.find((f) => result.errors[f]);
      ({ name: nameRef, email: emailRef, message: messageRef })[first ?? "name"].current?.focus();
      return;
    }
    setErrors({});

    // Bots get a normal-looking success and nothing is sent.
    if (looksLikeBot(honeypot.current?.value ?? "", startedAt.current, Date.now())) {
      setStatus("sent");
      return;
    }

    const href = mailtoHref(profile.email, result.data, t.subject);
    setMailto(href);
    if (!KEY) {
      setStatus("mailto");
      window.location.href = href;
      return;
    }

    setStatus("sending");
    const outcome = await sendMessage(result.data, { key: KEY, subject: t.subject });
    setStatus(outcome);
    if (outcome === "sent") {
      setValues({ name: "", email: "", message: "" });
      setTouched(false);
    }
  };

  const field = (name: Field) => ({
    id: `cf-${name}`,
    name,
    value: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `cf-${name}-err` : undefined,
  });

  const error = (name: Field) =>
    errors[name] ? (
      <p id={`cf-${name}-err`} className="cf-err">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form
      className="cf rv"
      noValidate
      onSubmit={onSubmit}
      onFocus={() => void loadValidators().catch(() => {})}
      aria-labelledby="cf-title"
    >
      <h3 id="cf-title" className="mo">
        {t.heading}
      </h3>

      <div className="cf-row">
        <div className="cf-f">
          <label htmlFor="cf-name">{t.name}</label>
          <input
            ref={nameRef}
            {...field("name")}
            type="text"
            autoComplete="name"
            maxLength={CONTACT_LIMITS.name.max}
            required
            onChange={(e) => update("name", e.target.value)}
          />
          {error("name")}
        </div>
        <div className="cf-f">
          <label htmlFor="cf-email">{t.email}</label>
          <input
            ref={emailRef}
            {...field("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            onChange={(e) => update("email", e.target.value)}
          />
          {error("email")}
        </div>
      </div>

      <div className="cf-f">
        <label htmlFor="cf-message">{t.message}</label>
        <textarea
          ref={messageRef}
          {...field("message")}
          rows={5}
          maxLength={CONTACT_LIMITS.message.max}
          required
          onChange={(e) => update("message", e.target.value)}
        />
        <div className="cf-meta">
          {error("message") ?? <span />}
          <span className="cf-count" aria-hidden="true">
            {values.message.length} / {CONTACT_LIMITS.message.max}
          </span>
        </div>
      </div>

      {/* Honeypot: hidden from people and screen readers, tempting to bots. */}
      <div className="cf-hp" aria-hidden="true">
        <label htmlFor="cf-botcheck">{t.honeypot}</label>
        <input ref={honeypot} id="cf-botcheck" name="botcheck" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="cf-foot">
        <button
          type="submit"
          className="bt p"
          disabled={status === "sending"}
          aria-disabled={status === "sending"}
        >
          {status === "sending" ? t.sending : t.submit}
        </button>
        <p className="cf-status" role="status" aria-live="polite">
          {status === "sent" && t.sent}
          {status === "mailto" && (
            <>
              {t.mailtoOpened}{" "}
              <a href={mailto} className="cf-link">
                {t.mailtoLink}
              </a>
            </>
          )}
          {status === "error" && (
            <>
              {t.error}{" "}
              <a href={mailto || `mailto:${profile.email}`} className="cf-link">
                {t.errorFallback}
              </a>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
