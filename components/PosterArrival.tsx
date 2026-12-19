"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arrive } from "@/lib/poster";

/** Lands the travelling poster once the new page is on screen. */
export function PosterArrival() {
  const pathname = usePathname();
  useEffect(() => {
    const frame = requestAnimationFrame(arrive);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return null;
}
