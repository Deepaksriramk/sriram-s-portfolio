import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { PosterArrival } from "@/components/PosterArrival";
import { Reveal } from "@/components/Reveal";
import { profile } from "@/content/profile";
import { nav, site } from "@/content/site";
import { introInitScript } from "@/lib/intro";
import { pageMeta } from "@/lib/seo";
import { themeInitScript } from "@/lib/theme";
import { anton, bricolage, mono } from "./fonts";
import "./globals.css";

// Defaults for every page; each page adds its own canonical URL and share card (lib/seo.ts).
// Icons and the manifest live in public/ (made by scripts/icons.mjs), not as app/ metadata
// files: Next's metadata loader breaks on the apostrophe in this project's folder name.
const { openGraph, twitter } = pageMeta({ description: site.description, path: "/" });
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: site.titleTemplate },
  description: site.description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  formatDetection: { telephone: false, address: false, email: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.webmanifest",
  openGraph,
  twitter,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0e14" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${anton.variable} ${mono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeInitScript};${introInitScript}` }} />
        {/* Without JavaScript, show everything instead of leaving reveal elements invisible. */}
        <noscript>
          <style>
            {
              ".rv,.hero h1 span,.sv .pp{opacity:1!important;transform:none!important}.sv .tx{opacity:1!important}.sv .ln{stroke-dashoffset:0!important}.cr{height:auto!important;-webkit-mask:none!important;mask:none!important}.cr dl{animation:none!important}.cr-btn{display:none}"
            }
          </style>
        </noscript>
      </head>
      <body id="top">
        {/* First in the tab order, so keyboard users reach "Skip intro" before the hidden page. */}
        <Intro />
        <a className="skip-link" href="#main">
          {site.skipLink}
        </a>
        <Header
          name={profile.name}
          nav={nav}
          themeToggleLabel={site.themeToggleLabel}
          menuLabel={site.menuLabel}
        />
        {children}
        <Footer />
        <Reveal />
        <PosterArrival />
      </body>
    </html>
  );
}
