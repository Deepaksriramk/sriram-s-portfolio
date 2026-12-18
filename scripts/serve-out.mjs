// Serves the static export in /out the way a static host would: clean URLs, the 404 page,
// the security headers from out/_headers, and brotli/gzip compression.
// Usage: node scripts/serve-out.mjs [port]
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
const port = Number(process.argv[2] ?? 3000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".webmanifest": "application/manifest+json",
};
const compressible = /^(text\/|application\/(json|xml|manifest)|image\/svg)/;

// out/_headers: "<path pattern>" lines followed by indented "Name: value" lines.
const rules = [];
const headersPath = join(out, "_headers");
if (existsSync(headersPath)) {
  for (const line of readFileSync(headersPath, "utf8").split("\n")) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) rules.push({ pattern: line.trim(), headers: {} });
    else {
      const i = line.indexOf(":");
      rules.at(-1).headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
}
const matches = (pattern, url) =>
  new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`).test(url);

createServer((req, res) => {
  const url = (req.url ?? "/").split("?")[0] ?? "/";
  const path = normalize(decodeURIComponent(url)).replace(/^([/\\])+/, "");
  let file = join(out, path);
  if (!file.startsWith(out)) return res.writeHead(403).end();
  // /resume → resume.html first: the export also writes a resume/ folder (route data), like
  // Vercel and Cloudflare Pages, which serve the .html file.
  if (existsSync(`${file}.html`) && !statSync(file, { throwIfNoEntry: false })?.isFile())
    file = `${file}.html`;
  else if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = existsSync(file);
  if (!found) file = join(out, "404.html");

  const type = types[extname(file)] ?? "application/octet-stream";
  const headers = { "content-type": type, vary: "accept-encoding" };
  for (const rule of rules) if (matches(rule.pattern, url)) Object.assign(headers, rule.headers);

  let body = readFileSync(file);
  const accept = String(req.headers["accept-encoding"] ?? "");
  if (compressible.test(type) && body.length > 1024) {
    if (accept.includes("br")) {
      body = brotliCompressSync(body);
      headers["content-encoding"] = "br";
    } else if (accept.includes("gzip")) {
      body = gzipSync(body);
      headers["content-encoding"] = "gzip";
    }
  }
  res.writeHead(found ? 200 : 404, headers);
  res.end(body);
}).listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
