"use client";

import { toggleDocumentTheme } from "@/lib/theme";

export function ThemeToggle({ label }: { label: string }) {
  return (
    <button type="button" className="ib" id="th" aria-label={label} onClick={() => toggleDocumentTheme()}>
      ◐
    </button>
  );
}
