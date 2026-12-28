"use client";

import { useEffect } from "react";

/**
 * Tells every boxed button (class "ink", in globals.css) where the pointer
 * crossed its edge, so its hover colour spreads from there and shrinks back
 * to there.
 */
export default function Ink() {
  useEffect(() => {
    const cross = (e: PointerEvent) => {
      const button = (e.target as Element).closest?.<HTMLElement>(".ink");
      if (!button || button.contains(e.relatedTarget as Node | null)) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty("--x", `${e.clientX - box.left}px`);
      button.style.setProperty("--y", `${e.clientY - box.top}px`);
    };
    document.addEventListener("pointerover", cross);
    document.addEventListener("pointerout", cross);
    return () => {
      document.removeEventListener("pointerover", cross);
      document.removeEventListener("pointerout", cross);
    };
  }, []);

  return null;
}
