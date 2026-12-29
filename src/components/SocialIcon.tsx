import type { ReactNode } from "react";
import type { site } from "@/lib/site";

const ICONS: Record<(typeof site.socials)[number]["label"], ReactNode> = {
  YouTube: (
    <>
      <rect x="2.2" y="5" width="19.6" height="14" rx="4.2" />
      <path d="m10.2 9.3 4.7 2.7-4.7 2.7Z" fill="currentColor" />
    </>
  ),
  Instagram: (
    <>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="16.9" cy="7.1" r=".5" fill="currentColor" />
    </>
  ),
  Spotify: (
    <>
      <circle cx="12" cy="12" r="9.4" />
      <path d="M6.9 9.3c3.5-1 7.3-.7 10.3 1M7.4 12.4c2.9-.8 6-.5 8.6.9M7.9 15.3c2.3-.6 4.7-.4 6.8.7" />
    </>
  ),
};

/** A social network's sign, in the text's colour. */
export default function SocialIcon({ label }: { label: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[label]}
    </svg>
  );
}
