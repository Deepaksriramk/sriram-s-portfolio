"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { nav, site } from "@/content/site";
import { fuzzyFilter } from "@/lib/fuzzy";
import { toggleDocumentTheme } from "@/lib/theme";

type Command = { id: string; label: string; group: string; keywords?: string; run: () => void };

const t = site.palette;

/**
 * Ctrl/⌘+K command palette. A native modal <dialog> provides the focus trap, Escape to close
 * and inert background; the list follows the ARIA combobox + listbox pattern.
 */
export function CommandPalette({ buttonClassName }: { buttonClassName: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listId = useId();

  const close = useCallback(() => dialog.current?.close(), []);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);
    const open = (href: string) => () => window.open(href, "_blank", "noopener");
    const sections: Command[] = [
      ...nav.map((n) => ({
        id: `s-${n.section}`,
        label: n.label,
        group: t.groups.sections,
        run: go(`/#${n.section}`),
      })),
      { id: "s-achievements", label: t.achievements, group: t.groups.sections, run: go("/#achievements") },
    ];
    const work: Command[] = projects.map((p) => ({
      id: `p-${p.slug}`,
      label: p.name,
      group: t.groups.projects,
      keywords: `${p.fullName} ${p.pitch} ${p.stack.join(" ")}`,
      // Vinaa has no case study: take people to its Play Store listing instead.
      run: p.caseStudy ? go(`/work/${p.slug}`) : p.links.playStore ? open(p.links.playStore) : go("/#work"),
    }));
    const actions: Command[] = [
      {
        id: "a-theme",
        label: t.actions.theme,
        group: t.groups.actions,
        keywords: "dark light mode",
        run: () => toggleDocumentTheme(),
      },
      {
        id: "a-email",
        label: t.actions.email,
        group: t.groups.actions,
        keywords: `contact ${profile.email}`,
        run: () => (window.location.href = `mailto:${profile.email}`),
      },
      {
        id: "a-resume",
        label: t.actions.resume,
        group: t.groups.actions,
        keywords: "cv pdf print",
        run: go("/resume"),
      },
    ];
    const links: Command[] = [
      { id: "l-github", label: "GitHub", group: t.groups.links, run: open(profile.links.github) },
      { id: "l-linkedin", label: "LinkedIn", group: t.groups.links, run: open(profile.links.linkedin) },
      { id: "l-leetcode", label: "LeetCode", group: t.groups.links, run: open(profile.links.leetcode) },
      { id: "l-hackerrank", label: "HackerRank", group: t.groups.links, run: open(profile.links.hackerrank) },
    ];
    return [...sections, ...work, ...actions, ...links];
  }, [router]);

  const results = useMemo(
    () => fuzzyFilter(commands, query, (c) => `${c.label} ${c.keywords ?? ""}`),
    [commands, query],
  );
  const active = results[Math.min(index, results.length - 1)];

  const show = useCallback(() => {
    const dl = dialog.current;
    if (!dl || dl.open) return;
    setQuery("");
    setIndex(0);
    dl.showModal();
    document.body.classList.add("ns");
    input.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) close();
        else show();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [show, close]);

  // Keep the highlighted option visible while moving with the arrow keys.
  useEffect(() => {
    if (active) document.getElementById(`${listId}-${active.id}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  function run(c: Command | undefined) {
    if (!c) return;
    close();
    c.run();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = results.length;
      if (n) setIndex((i) => (Math.min(i, n - 1) + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setIndex(e.key === "Home" ? 0 : Math.max(results.length - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(active);
    }
  }

  return (
    <>
      <button
        type="button"
        className={buttonClassName}
        aria-label={t.buttonLabel}
        title={t.buttonLabel}
        onClick={show}
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5 20 20" />
        </svg>
      </button>

      <dialog
        ref={dialog}
        className="cmdk"
        aria-label={t.title}
        onClose={() => document.body.classList.remove("ns")}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <input
          ref={input}
          className="cmdk-in"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
          aria-autocomplete="list"
          placeholder={t.placeholder}
          aria-label={t.placeholder}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={onKeyDown}
        />
        <ul className="cmdk-list" id={listId} role="listbox" aria-label={t.title}>
          {results.map((c) => (
            <li
              key={c.id}
              id={`${listId}-${c.id}`}
              role="option"
              aria-selected={c === active}
              className={c === active ? "on" : undefined}
              onMouseMove={() => setIndex(results.indexOf(c))}
              onClick={() => run(c)}
            >
              <span>{c.label}</span>
              <small>{c.group}</small>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p className="cmdk-empty" role="status">
            {t.empty}
          </p>
        )}
        <p className="cmdk-hint" aria-hidden="true">
          {t.hint}
        </p>
      </dialog>
    </>
  );
}
