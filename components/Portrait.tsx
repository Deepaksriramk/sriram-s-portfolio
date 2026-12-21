import { profile } from "@/content/profile";
import { vars } from "@/lib/style";

// Phones: a full-width background (.hero-photo in globals.css). Tablets: up to 20rem under the
// text. Desktop: about 0.85 × min(72svh, 36rem) beside it.
const PHONE = "(max-width: 759px)";
const SIZES = `${PHONE} 100vw, (min-width: 900px) 31rem, min(20rem, 100vw - 2.4rem)`;

/**
 * Full-length photo in the hero. AVIF/WebP files are pre-built by scripts/images.mjs.
 * Same markup as next/image with "priority", written by hand: a static export gets nothing else
 * from next/image, and importing it adds 5 KB of JavaScript to the home page.
 */
export function Portrait() {
  const photo = profile.photo;
  if (!photo) return null;
  const srcSet = (ext: string) => photo.widths.map((w) => `${photo.base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <>
      {/* The early load of "priority", limited to phones, where the photo opens the page. */}
      <link
        rel="preload"
        as="image"
        type="image/avif"
        imageSrcSet={srcSet("avif")}
        imageSizes="100vw"
        media={PHONE}
        fetchPriority="high"
      />
      <div className="hero-photo rv" style={vars({ "--d": ".3s" })}>
        <picture>
          <source type="image/avif" srcSet={srcSet("avif")} sizes={SIZES} />
          <source type="image/webp" srcSet={srcSet("webp")} sizes={SIZES} />
          <img
            src={`${photo.base}-800.webp`}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            decoding="async"
          />
        </picture>
      </div>
    </>
  );
}
