"use client";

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
