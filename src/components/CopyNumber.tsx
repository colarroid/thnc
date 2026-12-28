"use client";

import { useEffect, useState } from "react";

/** Copies an account number, and says so for a moment. */
export default function CopyNumber({
  number,
  label,
  className,
}: {
  number: string;
  /** Which account it is, for screen readers. */
  label: string;
  className?: string;
}) {
  const [said, setSaid] = useState<"Copied" | "Not copied" | null>(null);

  useEffect(() => {
    if (!said) return;
    const timer = window.setTimeout(() => setSaid(null), 2000);
    return () => window.clearTimeout(timer);
  }, [said]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setSaid("Copied");
    } catch {
      setSaid("Not copied"); // the number can still be selected by hand
    }
  };

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{said ?? "Copy"}</span>
      <span className="sr-only"> {label} account number</span>
    </button>
  );
}
