// Converts source photos in assets/ into small AVIF and WebP files in public/images/.
// Static export has no image optimizer, so this runs by hand when a photo changes:
//   node scripts/images.mjs
// Uses sharp, which Next.js already installs.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images");
mkdirSync(outDir, { recursive: true });

const jobs = [
  {
    // Full-length photo beside the hero text (desktop) or under it (phones and tablets).
    // The cut-out version (transparent background, made by scripts/cutout.mjs) so it blends
    // into the hero over its purple glow.
    src: "assets/photo-cutout.png",
    name: "me",
    widths: [480, 800, 1159],
  },
];

for (const job of jobs) {
  for (const w of job.widths) {
    let base = sharp(join(root, job.src));
    if (job.crop) base = base.extract(job.crop);
    base = base.resize({ width: w });
    await base
      .clone()
      .avif({ quality: 55 })
      .toFile(join(outDir, `${job.name}-${w}.avif`));
    await base
      .clone()
      .webp({ quality: 78 })
      .toFile(join(outDir, `${job.name}-${w}.webp`));
  }
  console.log(`${job.name}: ${job.widths.join(", ")}px AVIF + WebP`);
}
