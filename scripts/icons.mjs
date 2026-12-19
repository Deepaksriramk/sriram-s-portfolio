// Builds every icon from assets/avatar.png (the illustrated portrait). Run by hand when it changes:
//   node scripts/icons.mjs [outDir]
// Writes to public/: favicon.ico (16, 32, 48), apple-icon.png (180), and
// icons/icon-192.png, icon-512.png, icon-maskable-512.png (web manifest).
//   node scripts/icons.mjs --profile
// Writes large profile pictures to assets/profile/ instead (not part of the site).
// The blue circle and white corners are removed. A thin white outline keeps the dark hair and
// hoodie visible on dark browser tabs.
// (Not app/icon.* files: Next's metadata loader breaks on the apostrophe in this folder's name.)
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SRC = process.env.AVATAR ?? "assets/avatar.png";
const PROFILE = process.argv[2] === "--profile";
const OUT = PROFILE ? "assets/profile" : (process.argv[2] ?? "public");
mkdirSync(PROFILE ? OUT : `${OUT}/icons`, { recursive: true });

// The source drawing: a 1254px square holding a circle of flat blue with the portrait on it.
const CIRCLE = { x: 624.5, y: 628, r: 611 };
const BLUE = [118, 148, 188];
// Square crops of the drawing: [left, top, size].
const BUST = [180, 60, 880]; // head and shoulders, with the hoodie
const WIDE = [90, 0, 990]; // Android crops to a circle: keeps the head inside the central 80%

/** The portrait with a transparent background, as raw RGBA. */
async function cutOut() {
  const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // How much of each pixel is background blue: blue minus red is about 70 there and about 0 on
  // the dark hair and hoodie, so edge pixels fall in between.
  const blue = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++)
    blue[i] = Math.min(1, Math.max(0, (data[i * 3 + 2] - data[i * 3]) / (BLUE[2] - BLUE[0])));
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && blue[y * w + x] > 0.75;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let bg = 0;
      if (blue[i] > 0.75) bg = 1;
      else if (blue[i] > 0.05) {
        // Partly blue pixels count only next to the background (the hoodie is slightly blue too).
        near: for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++)
            if (solid(x + dx, y + dy)) {
              bg = blue[i];
              break near;
            }
      }
      const inside = Math.min(1, Math.max(0, CIRCLE.r - Math.hypot(x - CIRCLE.x, y - CIRCLE.y)));
      const a = (1 - bg) * inside;
      for (let c = 0; c < 3; c++) {
        // Take the blue tint out of edge pixels.
        const v = bg > 0 && bg < 1 ? (data[i * 3 + c] - bg * BLUE[c]) / (1 - bg) : data[i * 3 + c];
        out[i * 4 + c] = Math.min(255, Math.max(0, Math.round(v)));
      }
      out[i * 4 + 3] = Math.round(a * 255);
    }
  return keepLargest(out, w, h);
}

/** Clears stray specks: keeps only the largest connected shape. */
function keepLargest(px, w, h) {
  const label = new Int32Array(w * h);
  let best = 0;
  let bestSize = 0;
  for (let s = 0, n = 0; s < w * h; s++) {
    if (label[s] || px[s * 4 + 3] < 40) continue;
    label[s] = ++n;
    const stack = [s];
    let size = 0;
    while (stack.length) {
      const i = stack.pop();
      size++;
      const x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < w * h && !label[j] && px[j * 4 + 3] >= 40) {
          label[j] = n;
          stack.push(j);
        }
    }
    if (size > bestSize) [best, bestSize] = [n, size];
  }
  for (let i = 0; i < w * h; i++) if (label[i] !== best && px[i * 4 + 3] >= 40) px[i * 4 + 3] = 0;
  return { data: px, width: w, height: h };
}

const figure = await cutOut();
const raw = { raw: { width: figure.width, height: figure.height, channels: 4 } };

/** One icon: cropped, outlined, colours lifted a little, and sharpened after scaling. */
async function icon(size, [left, top, side], outlinePx) {
  const area = { left, top, width: side, height: side };
  const lift = size <= 48 ? { a: 0.87, b: 34 } : { a: 0.93, b: 16 };
  const person = await sharp(figure.data, raw)
    .extract(area)
    .modulate({ brightness: 1.06, saturation: 1.12 })
    // Lift the near-black hoodie and hair so their shape shows, most of all at tab size.
    .linear([lift.a, lift.a, lift.a, 1], [lift.b, lift.b, lift.b, 0])
    .png()
    .toBuffer();
  // Outline: the shape grown by about `outlinePx` final pixels, in white.
  const grow = (outlinePx * side) / size;
  const mask = await sharp(figure.data, raw)
    .extract(area)
    .extractChannel(3)
    .blur(Math.max(0.3, grow / 1.5))
    .linear(30, 0)
    .raw()
    .toBuffer();
  const outline = await sharp({ create: { width: side, height: side, channels: 3, background: "#fff" } })
    .joinChannel(mask, { raw: { width: side, height: side, channels: 1 } })
    .png()
    .toBuffer();
  const full = await sharp(outline)
    .composite([{ input: person }])
    .png()
    .toBuffer();
  // Enlarged pictures need a wider sharpening radius to crisp up the drawn lines.
  const large = { sigma: (0.6 * size) / side, m1: 0.3, m2: 1.6 };
  return sharp(full)
    .resize(size, size, { kernel: "lanczos3" })
    .sharpen(size <= 48 ? { sigma: 0.6 } : size > side ? large : { sigma: 0.5, m1: 0.4, m2: 0.8 })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Full-bleed square for icons the OS crops (Apple, Android): the portrait on the site's purple. */
async function onPurple(size, crop, outline = 0.014) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><radialGradient id="g" cy=".42" r=".75"><stop stop-color="#8b5cf6"/><stop offset="1" stop-color="#4c1d95"/></radialGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  return sharp(Buffer.from(svg))
    .composite([{ input: await icon(size, crop, size * outline) }])
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// ICO holding PNG images (supported by every current browser).
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = 6 + dir.length;
  images.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt16LE(1, o + 4); // colour planes
    dir.writeUInt16LE(32, o + 6); // bits per pixel
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...images.map((i) => i.data)]);
}

async function siteIcons() {
  const small = [
    { size: 16, data: await icon(16, BUST, 1) },
    { size: 32, data: await icon(32, BUST, 1.5) },
    { size: 48, data: await icon(48, BUST, 2) },
  ];
  writeFileSync(`${OUT}/favicon.ico`, ico(small));
  writeFileSync(`${OUT}/apple-icon.png`, await onPurple(180, BUST));
  writeFileSync(`${OUT}/icons/icon-192.png`, await icon(192, BUST, 5));
  writeFileSync(`${OUT}/icons/icon-512.png`, await icon(512, BUST, 10));
  writeFileSync(`${OUT}/icons/icon-maskable-512.png`, await onPurple(512, WIDE));
  console.log(`icons: ${OUT}/favicon.ico, apple-icon.png, icons/*`);
}

/** Sites crop profile pictures to a circle, so these use the crop that keeps the head inside it. */
async function profilePictures() {
  const purple = await onPurple(4096, WIDE, 0.006);
  writeFileSync(`${OUT}/profile-4096.png`, purple);
  writeFileSync(`${OUT}/profile-4096-transparent.png`, await icon(4096, WIDE, 4096 * 0.006));
  // Small enough for any site's upload limit.
  const upload = sharp(purple).resize(1024, 1024).jpeg({ quality: 94, chromaSubsampling: "4:4:4" });
  writeFileSync(`${OUT}/profile-1024.jpg`, await upload.toBuffer());
  console.log(`profile pictures: ${OUT}/`);
}

await (PROFILE ? profilePictures() : siteIcons());
