"use client";

import { useEffect, useState } from "react";

type Props = {
  label: string;
  items: { id: string; label: string }[];
};

/** Sticky "On this page" list (desktop only), highlighting the section being read. */
export function CaseToc({ label, items }: Props) {
  const [active, setActive] = useState(-1);

  // A clicked entry stays highlighted until the reader scrolls on their own: sections near
  // the end of the page can't scroll up to the top, so position alone would pick another.
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (!pinned) return;
    const unpin = () => setPinned(false);
    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    events.forEach((e) => addEventListener(e, unpin, { passive: true }));
    return () => events.forEach((e) => removeEventListener(e, unpin));
  }, [pinned]);

  useEffect(() => {
    if (pinned) return;
    const sections = items.map((i) => document.getElementById(i.id));
    const onScroll = () => {
      let current = -1;
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top < innerHeight * 0.35) current = i;
      });
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [items, pinned]);

  return (
    <nav className="cs-toc" aria-label={label}>
      <p className="mo">{label}</p>
      <ol>
        {items.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={i === active ? "on" : undefined}
              aria-current={i === active ? "true" : undefined}
              onClick={() => {
                // mousedown / Enter keydown fire before click, so they can't unpin this.
                setActive(i);
                setPinned(true);
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
