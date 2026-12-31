import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Ink from "@/components/Ink";
import { site } from "@/lib/site";
import "./globals.css";

// The church's serif, served from this site (thehopenation.church won't let
// other sites load its copy). Only the Regular weight is available.
const reckless = localFont({
  src: "./fonts/RecklessNeue-Regular.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-reckless",
  display: "swap",
});

// The hero title face, as on thehopenation.church (served from this site too).
const schabo = localFont({
  src: "./fonts/Schabo.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-schabo",
  display: "swap",
});

// Body and UI text.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Each page is its own original, whichever address it is opened at.
  alternates: { canonical: "./" },
  title: "The Hope Nation Church",
  description:
    "The Hope Nation Church, Lagos. A home for worship, family, purpose and hope.",
};

export const viewport: Viewport = {
  themeColor: "#0c0b0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Links within a page glide; a new page starts at its top at once.
      data-scroll-behavior="smooth"
      className={`${reckless.variable} ${schabo.variable} ${inter.variable}`}
    >
      <body>
        {children}
        <div className="grain" aria-hidden="true" />
        <Ink />
        {/* Visits and loading speed, in the Vercel dashboard. No cookies. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
