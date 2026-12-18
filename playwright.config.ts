import { defineConfig } from "@playwright/test";

// Smoke test against the static export: run `npm run build` first.
// On Windows it uses the installed Microsoft Edge (no browser download needed).
export default defineConfig({
  testDir: "tests/e2e",
  reporter: "list",
  use: {
    baseURL: "http://localhost:4320",
    channel: process.platform === "win32" ? "msedge" : undefined,
  },
  webServer: { command: "node scripts/serve-out.mjs 4320", port: 4320, reuseExistingServer: !process.env.CI },
});
