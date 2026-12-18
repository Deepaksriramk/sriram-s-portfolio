"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Screenshot } from "@/content/types";

type Labels = {
  close: string;
  prev: string;
  next: string;
};

/**
 * Screenshot grid with a lightbox (native modal dialog: focus stays inside, Escape closes,
 * arrow keys move between shots). Never used for Vinaa.
 */
export function Gallery({
  shots,
  labels,
  counter,
}: {
  shots: Screenshot[];
  labels: Labels;
  counter: string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const dl = dialog.current;
    if (index !== null && dl && !dl.open) {
      dl.showModal();
      document.body.classList.add("ns");
    }
  }, [index]);

  const step = (d: number) => setIndex((i) => (i === null ? i : (i + d + shots.length) % shots.length));
  const shot = index === null ? null : shots[index];
  const many = shots.length > 1;

  return (
    <>
      <ul className="cs-shots">
        {shots.map((s, i) => (
          <li key={s.src} className="rv">
            <button type="button" onClick={() => setIndex(i)}>
              <Image
                src={s.src}
                alt={s.alt}
                width={s.width}
                height={s.height}
                sizes="(min-width: 760px) 16rem, 50vw"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={shot?.alt}
        onClose={() => {
          document.body.classList.remove("ns");
          setIndex(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          if (!many) return;
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {shot && index !== null && (
          <>
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="min(64rem, 100vw)"
            />
            <div className="lb-bar">
              {many && (
                <button type="button" className="ib" aria-label={labels.prev} onClick={() => step(-1)}>
                  ←
                </button>
              )}
              <p aria-live="polite">
                {shot.alt}
                {many && <small>{counter[index]}</small>}
              </p>
              {many && (
                <button type="button" className="ib" aria-label={labels.next} onClick={() => step(1)}>
                  →
                </button>
              )}
              <button
                type="button"
                className="ib"
                aria-label={labels.close}
                onClick={() => dialog.current?.close()}
              >
                ×
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
