// Builds every icon from assets/mark.svg. Run by hand when the mark changes:
//   node scripts/icons.mjs
// Writes to public/: icon.svg, favicon.ico (16 + 32), apple-icon.png (180), and
// icons/icon-192.png, icon-512.png, icon-maskable-512.png (web manifest).
// (Not app/icon.* files: Next's metadata loader breaks on the apostrophe in this folder's name.)
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SRC = "assets/mark.svg";
const svg = readFileSync(SRC);
mkdirSync("public/icons", { recursive: true });

const png = (size, density = 72 * (size / 64) * 2) => sharp(svg, { density }).resize(size, size).png().toBuffer();

// Full-bleed square with the mark inset, for icons the OS crops (Apple, Android maskable).
async function padded(size, scale) {
  const inner = await png(Math.round(size * scale));
  return sharp({ create: { width: size, height: size, channels: 4, background: "#07070a" } })
    .composite([{ input: inner, gravity: "center" }])
    .png()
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

copyFileSync(SRC, "public/icon.svg");
writeFileSync("public/favicon.ico", ico([{ size: 16, data: await png(16) }, { size: 32, data: await png(32) }]));
writeFileSync("public/apple-icon.png", await padded(180, 0.86));
writeFileSync("public/icons/icon-192.png", await png(192));
writeFileSync("public/icons/icon-512.png", await png(512));
// Maskable: the important part must sit inside the central 80% circle.
writeFileSync("public/icons/icon-maskable-512.png", await padded(512, 0.72));
console.log("icons: public/icon.svg, favicon.ico, apple-icon.png, icons/*");
