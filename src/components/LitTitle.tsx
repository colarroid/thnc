"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./Gather.module.css";

/** A grey heading whose letters turn white one after another as it is
    scrolled up the screen. */
export default function LitTitle({ id, text }: { id: string; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const letters = [...text];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const light = () => {
      raf = 0;
      const vh = window.innerHeight;
      const { top } = el.getBoundingClientRect();
      // From three quarters of the way down the screen until its top.
      const seen = 1 - top / (vh * 0.75);
      el.style.setProperty("--lit", Math.min(1, Math.max(0, seen)).toFixed(3));
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(light);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <h2
      ref={ref}
      id={id}
      className={s.title}
      style={{ "--count": letters.length } as CSSProperties}
    >
      {/* Read out as a sentence, not letter by letter. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {letters.map((letter, i) =>
          letter === " " ? (
            " "
          ) : (
            <i key={i} style={{ "--i": i } as CSSProperties}>
              {letter}
            </i>
          ),
        )}
      </span>
    </h2>
  );
}
