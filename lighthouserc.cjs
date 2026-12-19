// Lighthouse CI: mobile audits of the built site (npm run build first), served the way a
// static host would serve it (scripts/serve-out.mjs: compression + security headers).
//   npm run lighthouse   → reports in compare/lighthouse/
// Uses Chrome, or Edge on Windows (set CHROME_PATH to use another browser).
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
if (!process.env.CHROME_PATH && process.platform === "win32") process.env.CHROME_PATH = edge;

const PORT = 4340;
const pages = ["/", "/work/saai-clinic", "/work/igen", "/work/waste-detection", "/resume"];

module.exports = {
  ci: {
    collect: {
      startServerCommand: `node scripts/serve-out.mjs ${PORT}`,
      startServerReadyPattern: "Serving out/",
      url: pages.map((p) => `http://localhost:${PORT}${p}`),
      numberOfRuns: Number(process.env.LH_RUNS ?? 3),
      settings: { chromeFlags: "--headless=new --no-first-run" },
    },
    assert: {
      // The brief: 95 or higher in all four categories, on mobile. Judged on the middle run of
      // each page (the default takes the best one).
      aggregationMethod: "median",
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
    upload: { target: "filesystem", outputDir: "compare/lighthouse" },
  },
};
