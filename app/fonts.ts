import localFont from "next/font/local";

// Self-hosted copies of the exact files Google Fonts serves to the approved design (see
// app/fonts/README.md), with the same @font-face descriptors, so text renders identically.
// No metric-adjusted Arial fallback: characters the fonts lack (→, ◐, ☰) fall through to
// system-ui exactly as in Appendix A. next/font only accepts literal values here, so the
// latin unicode-range is repeated in each declaration.

export const bricolage = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "700", style: "normal" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-bricolage",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "100%" },
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const anton = localFont({
  src: [{ path: "./fonts/anton-latin.woff2", weight: "400", style: "normal" }],
  variable: "--font-anton",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const mono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/jetbrains-mono-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-jbm",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});
