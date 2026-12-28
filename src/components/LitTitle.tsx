"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./Gather.module.css";

/** A heading whose words light up one after another as it is scrolled
    through the screen, as the introduction's letters do. */
export default function LitTitle({ id, text }: { id: string; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const light = () => {
      raf = 0;
      const vh = window.innerHeight;
      const { top } = el.getBoundingClientRect();
      // From just inside the screen until a little above its middle.
      const seen = (vh * 0.92 - top) / (vh * 0.52);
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
      style={{ "--count": words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </h2>
  );
}
