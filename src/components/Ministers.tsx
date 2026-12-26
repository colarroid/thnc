"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { ministers } from "@/lib/ministers";
import s from "./Ministers.module.css";

const COUNT = ministers.length;
/** Sideways travel, in pixels, that counts as a swipe. */
const SWIPE = 48;

/**
 * Our ministers, one full-width portrait at a time. A row of names runs along
 * the bottom, clear of the faces; the line over the current name fills, then the next one follows.
 * The filling line is the timer: when its animation ends, the slide moves on.
 */
export default function Ministers() {
  const [active, setActive] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [stopped, setStopped] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipeFrom = useRef<number | null>(null);

  // Only runs while the section is properly in view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => setActive((i + COUNT) % COUNT);

  const onKeyDown = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: COUNT - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
    tabRefs.current[(to + COUNT) % COUNT]?.focus();
  };

  const onPointerUp = (e: PointerEvent) => {
    if (swipeFrom.current === null) return;
    const dx = e.clientX - swipeFrom.current;
    swipeFrom.current = null;
    if (Math.abs(dx) > SWIPE) go(active + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      ref={rootRef}
      id="ministers"
      className={`${s.ministers} ${onScreen && !stopped ? "" : s.paused}`}
      aria-labelledby="ministers-title"
    >
      <div
        className={s.slides}
        onPointerDown={(e) => (swipeFrom.current = e.clientX)}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeFrom.current = null)}
      >
        {ministers.map((m, i) => (
          <div
            key={m.name}
            id={`minister-${i}`}
            role="tabpanel"
            aria-labelledby={`minister-tab-${i}`}
            aria-hidden={i !== active}
            className={`${s.slide} ${i === active ? s.on : ""}`}
            style={{ "--tone": m.tone } as CSSProperties}
          >
            <div className={s.photo}>
              <Image
                src={m.photo}
                alt={`Portrait of ${m.name}`}
                fill
                sizes="(max-width: 767px) 220vw, 65vw"
                draggable={false}
              />
            </div>
            <div className={s.shade} />
            <div className={s.caption}>
              <p className={s.name}>
                <span>{m.name}</span>
              </p>
              <p className={s.role}>
                <span>{m.role}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <h2 id="ministers-title" className={s.label}>
        / Our ministers
      </h2>

      <div
        className={s.tabs}
        role="tablist"
        aria-labelledby="ministers-title"
        onKeyDown={onKeyDown}
      >
        {ministers.map((m, i) => (
          <button
            key={m.name}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`minister-tab-${i}`}
            type="button"
            role="tab"
            aria-label={`${m.name}, ${m.role}`}
            aria-selected={i === active}
            aria-controls={`minister-${i}`}
            tabIndex={i === active ? 0 : -1}
            className={s.tab}
            onClick={() => go(i)}
          >
            <span className={s.track}>
              {i === active && (
                <span className={s.fill} onAnimationEnd={() => go(i + 1)} />
              )}
            </span>
            <span className={s.tabName}>{m.name}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className={s.toggle}
        onClick={() => setStopped((v) => !v)}
      >
        {stopped ? "Play" : "Pause"}
        <span className="sr-only"> the ministers slideshow</span>
      </button>
    </section>
  );
}
