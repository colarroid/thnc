"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { currentFor } from "@/lib/site";
import { useEffect, useState } from "react";

/** This year, read in the browser so a page built last year isn't stale. */
export function Year() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setYear(new Date().getFullYear()));
    return () => cancelAnimationFrame(raf);
  }, []);
  return year;
}

export function BackToTop({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.scrollTo({ top: 0 })}
    >
      Back to top
    </button>
  );
}

/** A link to one of our own pages, marked when it is the page being visited. */
export function PageLink(props: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  const current = currentFor(props.href, usePathname());
  return <Link {...props} aria-current={current} />;
}
