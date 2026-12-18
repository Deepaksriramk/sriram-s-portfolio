// Cuts the photo out of its plain light-grey studio background, so it can blend into the hero.
// Flood-fills from the image edges through pixels that look like the backdrop (light, colourless,
// smooth, changing gradually), then softens the edge of the mask. Usage: node scripts/cutout.mjs
//   in:  assets/photo-original.png   out: assets/photo-cutout.png (RGBA)
import sharp from "sharp";

const SRC = "assets/photo-original.png";
const OUT = "assets/photo-cutout.png";
const MIN_LUM = 160; // backdrop is 180–230; the suit is 100–170
const MAX_LUM = 236; // the white shirt (about 248) is brighter than any backdrop
const MAX_SAT = 22; // backdrop is grey: channels within a few levels of each other
const MAX_STEP = 6; // largest change between neighbouring backdrop pixels

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
// Decide on a smoothed copy: the backdrop has fine noise that would otherwise stop the fill.
const smooth = await sharp(SRC).removeAlpha().median(3).raw().toBuffer();
const W = info.width;
const H = info.height;
const at = (i) => [smooth[i * 3], smooth[i * 3 + 1], smooth[i * 3 + 2]];
const lum = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;
const sat = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);

// Texture: the backdrop is smooth (local std-dev about 0.6); the suit's weave is 3 or more,
// even where it is lit to the same grey. Std-dev of brightness over a 7×7 window.
const grey = await sharp(SRC).removeAlpha().greyscale().raw().toBuffer();
const R = 3;
const sum = new Float64Array((W + 1) * (H + 1));
const sq = new Float64Array((W + 1) * (H + 1));
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const v = grey[y * W + x];
    const k = (y + 1) * (W + 1) + x + 1;
    sum[k] = v + sum[k - 1] + sum[k - W - 1] - sum[k - W - 2];
    sq[k] = v * v + sq[k - 1] + sq[k - W - 1] - sq[k - W - 2];
  }
const box = (t, x0, y0, x1, y1) =>
  t[y1 * (W + 1) + x1] - t[y0 * (W + 1) + x1] - t[y1 * (W + 1) + x0] + t[y0 * (W + 1) + x0];
const texture = (i) => {
  const x = i % W;
  const y = (i / W) | 0;
  const x0 = Math.max(0, x - R);
  const y0 = Math.max(0, y - R);
  const x1 = Math.min(W, x + R + 1);
  const y1 = Math.min(H, y + R + 1);
  const n = (x1 - x0) * (y1 - y0);
  const m = box(sum, x0, y0, x1, y1) / n;
  return Math.sqrt(Math.max(0, box(sq, x0, y0, x1, y1) / n - m * m));
};
const MAX_TEXTURE = 1.6;
const looksLikeBackdrop = (c, i) =>
  lum(c) >= MIN_LUM && lum(c) <= MAX_LUM && sat(c) <= MAX_SAT && texture(i) <= MAX_TEXTURE;

// 1 = backdrop. Breadth-first fill from every edge pixel.
const bg = new Uint8Array(W * H);
const queue = new Int32Array(W * H);
let head = 0;
let tail = 0;
const seed = (i) => {
  if (!bg[i] && looksLikeBackdrop(at(i), i)) {
    bg[i] = 1;
    queue[tail++] = i;
  }
};
for (let x = 0; x < W; x++) {
  seed(x);
  seed((H - 1) * W + x);
}
for (let y = 0; y < H; y++) {
  seed(y * W);
  seed(y * W + W - 1);
}
// The backdrop between the legs only reaches the edge through the textured floor: seed it too.
const EXTRA_SEEDS = [[600, 1100]];
for (const [x, y] of EXTRA_SEEDS) seed(y * W + x);
while (head < tail) {
  const i = queue[head++];
  const c = at(i);
  const x = i % W;
  const y = (i / W) | 0;
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
    if (j < 0 || bg[j]) continue;
    const n = at(j);
    const step = Math.max(Math.abs(n[0] - c[0]), Math.abs(n[1] - c[1]), Math.abs(n[2] - c[2]));
    if (step <= MAX_STEP && looksLikeBackdrop(n, j)) {
      bg[j] = 1;
      queue[tail++] = j;
    }
  }
}

// Edge pass: the texture window stops the fill a few pixels short of the outline, and hair
// fades into the backdrop through soft in-between tones. Grow the backdrop up to EDGE_PX
// further into pixels that are within EDGE_TOL of the backdrop colour they grow from. The lit
// suit is ~28 levels darker than the backdrop, skin is coloured and the shirt is brighter.
const EDGE_PX = 12;
const EDGE_TOL = 14;
const raw = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
const ref = new Float32Array(W * H); // brightness of the backdrop each edge pixel grew from
let frontier = [];
for (let i = 0; i < W * H; i++)
  if (bg[i]) {
    ref[i] = lum(raw(i));
    frontier.push(i);
  }
for (let d = 0; d < EDGE_PX && frontier.length; d++) {
  const nextFrontier = [];
  for (const i of frontier) {
    const x = i % W;
    const y = (i / W) | 0;
    for (const j of [
      x > 0 ? i - 1 : -1,
      x < W - 1 ? i + 1 : -1,
      y > 0 ? i - W : -1,
      y < H - 1 ? i + W : -1,
    ]) {
      if (j < 0 || bg[j]) continue;
      const n = raw(j);
      if (Math.abs(lum(n) - ref[i]) <= EDGE_TOL && sat(n) <= MAX_SAT) {
        bg[j] = 1;
        ref[j] = ref[i];
        nextFrontier.push(j);
      }
    }
  }
  frontier = nextFrontier;
}

// Keep only what is connected to the body (drops floor speckles and shadows that came loose).
const BODY = [580, 500];
const keep = new Uint8Array(W * H);
head = 0;
tail = 0;
const start = BODY[1] * W + BODY[0];
keep[start] = 1;
queue[tail++] = start;
while (head < tail) {
  const i = queue[head++];
  const x = i % W;
  const y = (i / W) | 0;
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
    if (j < 0 || keep[j] || bg[j]) continue;
    keep[j] = 1;
    queue[tail++] = j;
  }
}
for (let i = 0; i < W * H; i++) if (!keep[i]) bg[i] = 1;

// Alpha: subject 255, backdrop 0. Pull the edge in by 2px (drops the light fringe), then feather it.
const alpha = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) alpha[i] = bg[i] ? 0 : 255;
const feathered = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } })
  .erode(2)
  .blur(1.2)
  .extractChannel(0)
  .raw()
  .toBuffer();

await sharp(data, { raw: { width: W, height: H, channels: 3 } })
  .joinChannel(feathered, { raw: { width: W, height: H, channels: 1 } })
  .png()
  .toFile(OUT);

const kept = feathered.reduce((n, a) => n + (a > 127 ? 1 : 0), 0);
console.log(`${OUT}: ${W}×${H}, subject ${((kept / (W * H)) * 100).toFixed(1)}% of the frame`);
