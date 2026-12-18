import { DEV } from "@/lib/env";

/** A dashed "still to write" box. Development only: the production build renders nothing. */
export function Todo({ children }: { children: React.ReactNode }) {
  if (!DEV) return null;
  return <div className="cs-todo">{children}</div>;
}

/** Marks a section written as a draft for you to edit. Development only. */
export function DraftTag({ show, label }: { show: boolean; label: string }) {
  if (!DEV || !show) return null;
  return <span className="cs-draft">{label}</span>;
}
