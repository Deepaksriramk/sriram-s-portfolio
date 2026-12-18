import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: `next build` writes plain HTML, CSS and JS to /out.
  output: "export",
  // Static export has no image server. Images are converted to WebP/AVIF at build time instead.
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // Dev server only: extra hostnames allowed to load dev resources (live reload), e.g. your
  // computer's network address when you open the site on your phone. Set DEV_ORIGINS in
  // .env.local, comma-separated. Has no effect on the built site.
  allowedDevOrigins: (process.env.DEV_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};

export default nextConfig;
