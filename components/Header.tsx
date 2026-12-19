"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "@/content/types";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  name: string;
  nav: readonly NavItem[];
  themeToggleLabel: string;
  menuLabel: string;
};

const MOBILE = "(max-width: 759px)";

export function Header({ name, nav, themeToggleLabel, menuLabel }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [mobile, setMobile] = useState(false);

  // Below 760px the nav is an off-screen panel: keep its links out of the tab order until it opens.
  useEffect(() => {
    const mq = matchMedia(MOBILE);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Keep the active-section highlight in sync with the current scroll position. Sections exist
  // only on the home page, so look them up again after every page change.
  useEffect(() => {
    const sections = nav.map((n) => document.getElementById(n.section));
    const onScroll = () => {
      let current = -1;
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = i;
      });
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [nav, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="hd">
        <Link className="lg" href="/#home">
          {name}
        </Link>
        <nav className={open ? "nav o" : "nav"} id="nav" aria-label="Main" inert={mobile && !open}>
          {nav.map((n, i) => (
            <Link
              key={n.section}
              href={`/#${n.section}`}
              className={i === active ? "on" : undefined}
              aria-current={i === active ? "true" : undefined}
              onClick={() => setOpen(false)}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <CommandPalette buttonClassName="ib" />
        <ThemeToggle label={themeToggleLabel} />
        <button
          type="button"
          className="ib"
          id="mb"
          aria-label={menuLabel}
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((o) => !o)}
        >
          ☰
        </button>
      </header>
    </>
  );
}
