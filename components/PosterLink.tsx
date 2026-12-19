"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type ComponentProps, type RefObject } from "react";
import { canFly, leavePage } from "@/lib/poster";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate" | "ref"> & {
  href: string;
  /** Poster colour (c1 to c4). With it, the poster grows into the next page's header. */
  poster?: string;
  /** Where the poster starts. Default: the link itself. */
  from?: RefObject<HTMLElement | null>;
  onLeave?: () => void;
};

/** A link to another page with a soft cut instead of a hard one. See lib/poster.ts. */
export function PosterLink({ href, poster, from, onLeave, ...rest }: Props) {
  const router = useRouter();
  const self = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      {...rest}
      ref={self}
      href={href}
      onNavigate={(e) => {
        if (!canFly()) return;
        e.preventDefault();
        onLeave?.();
        void leavePage((from ?? self).current, poster, () => router.push(href));
      }}
    />
  );
}
