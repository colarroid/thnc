"use client";

import { Playfair_Display } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import HeroGlow from "./HeroGlow";
import h from "./Hero.module.css";
import s from "./GlowHero.module.css";

const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

/** An inner page's opening in the home hero's style, over moving colour: a
    line with a dot, the title and the buttons (`children`). It stops short of
    the screen's bottom, so what follows shows on the first screen. */
export default function GlowHero({
  status,
  open = false,
  lines,
  children,
}: {
  status: ReactNode;
  /** A green dot, not a red one. */
  open?: boolean;
  /** The title, line by line. */
  lines: string[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    if (ref.current) watch.observe(ref.current);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
    };
  }, []);

  return (
    <section ref={ref} className={s.hero} aria-labelledby="page-title">
      <div className={s.glow} aria-hidden="true">
        <HeroGlow active={seen} />
      </div>
      <div className={`${h.titleBlock} ${s.block} ${ready ? h.in : ""}`}>
        <p className={`${s.status} ${open ? s.open : ""}`}>{status}</p>
        <h1 id="page-title" className={`${h.title} ${playfair.className}`}>
          {lines.map((line) => (
            <span key={line} className={h.titleLine}>
              <span>{line} </span>
            </span>
          ))}
        </h1>
        <div className={h.buttons}>{children}</div>
      </div>
    </section>
  );
}
