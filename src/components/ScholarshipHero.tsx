"use client";

import { Playfair_Display } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { scholarship } from "@/lib/scholarship";
import { CheckButton } from "./ScholarshipChecker";
import { Chevron } from "./heroButton";
import HeroGlow from "./HeroGlow";
import h from "./Hero.module.css";
import s from "./ScholarshipHero.module.css";

const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

/** The home page's hero, with the scholarship's title. It leaves room below
    for the "On this page" bar, so both show on the first screen. */
export default function ScholarshipHero() {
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

  const { open, session, form } = scholarship;
  return (
    <section ref={ref} className={s.hero} aria-labelledby="scholarship-title">
      <div className={h.glow} aria-hidden="true">
        <HeroGlow active={seen} />
      </div>
      <div className={`${h.titleBlock} ${s.block} ${ready ? h.in : ""}`}>
        <p className={`${s.status} ${open ? s.open : ""}`}>
          {open ? "Applications are open" : "Applications are now closed"}
        </p>
        <h1
          id="scholarship-title"
          className={`${h.title} ${playfair.className}`}
        >
          <span className={h.titleLine}>
            <span>The Hope Nation </span>
          </span>
          <span className={h.titleLine}>
            <span>Church Scholarship </span>
          </span>
          <span className={h.titleLine}>
            <span>{session}</span>
          </span>
        </h1>
        <div className={h.buttons}>
          {open && (
            <a className={`ink ${h.button} ${h.solid}`} href={form}>
              Apply now <Chevron />
            </a>
          )}
          <a className={`ink ${h.button} ${open ? "" : h.solid}`} href="#offer">
            See what’s on offer <Chevron />
          </a>
          {!open && (
            <CheckButton className={`ink ${h.button}`}>
              Check if you qualify <Chevron />
            </CheckButton>
          )}
        </div>
      </div>
    </section>
  );
}
