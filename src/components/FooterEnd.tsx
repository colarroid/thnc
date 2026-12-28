"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { currentFor } from "@/lib/site";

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

/** The drifting name. It only moves while it is on screen (data-on). */
export function Drift({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) =>
      el.toggleAttribute("data-on", entry.isIntersecting),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <div>{children}</div>
    </div>
  );
}
