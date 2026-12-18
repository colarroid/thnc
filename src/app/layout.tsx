import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import localFont from "next/font/local";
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

// Body and UI text.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Backup serif, only seen if Reckless Neue fails to load.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: "The Hope Nation Church",
  description:
    "The Hope Nation Church, Lagos. A home for worship, family, purpose and hope.",
};

export const viewport: Viewport = {
  themeColor: "#0c0b0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${reckless.variable} ${inter.variable} ${fraunces.variable}`}>
      <body>
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
