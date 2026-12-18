import { profile } from "@/content/profile";
import { vars } from "@/lib/style";

// Rendered width: about 0.85 × min(72svh, 36rem) beside the hero text on desktop,
// up to 20rem under it on phones and tablets.
const SIZES = "(min-width: 900px) 31rem, min(20rem, 100vw - 2.4rem)";

/** Full-length photo in the hero. AVIF/WebP files are pre-built by scripts/images.mjs. */
export function Portrait() {
  const photo = profile.photo;
  if (!photo) return null;
  const srcSet = (ext: string) => photo.widths.map((w) => `${photo.base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <div className="hero-photo rv" style={vars({ "--d": ".3s" })}>
      <picture>
        <source type="image/avif" srcSet={srcSet("avif")} sizes={SIZES} />
        <source type="image/webp" srcSet={srcSet("webp")} sizes={SIZES} />
        <img
          src={`${photo.base}-800.webp`}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
    </div>
  );
}
