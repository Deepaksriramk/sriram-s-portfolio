// Windows Smart App Control blocks the native SWC binary of Next.js. This copies the official
// WebAssembly build (@next/swc-wasm-nodejs) to where Next looks for its fallback; Next's own
// download of it fails on this machine. (Vitest's Rollup uses @rollup/wasm-node via npm overrides.)
// Runs after `npm install` and before dev, build and test. Does nothing outside Windows, and
// nothing if the files are already in place.
import { cpSync, existsSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "win32") process.exit(0);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
const versionOf = (pkgJson) => JSON.parse(readFileSync(pkgJson, "utf8")).version;

// 1. Next.js looks for SWC WASM in node_modules/next/wasm/@next/swc-wasm-nodejs.
const nextDir = dirname(require.resolve("next/package.json"));
const swcSrc = dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
const swcDest = join(nextDir, "wasm", "@next", "swc-wasm-nodejs");
const nextVersion = versionOf(join(nextDir, "package.json"));
const swcVersion = versionOf(join(swcSrc, "package.json"));
if (nextVersion !== swcVersion) {
  console.warn(
    `[wasm-fallbacks] next is ${nextVersion} but @next/swc-wasm-nodejs is ${swcVersion}. Keep them equal.`,
  );
}
if (!existsSync(join(swcDest, "wasm.js")) || versionOf(join(swcDest, "package.json")) !== swcVersion) {
  rmSync(swcDest, { recursive: true, force: true });
  cpSync(swcSrc, swcDest, { recursive: true });
  console.log(`[wasm-fallbacks] SWC WASM ${swcVersion} ready`);
}
