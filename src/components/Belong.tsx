"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Chevron } from "./heroButton";
import Words from "./Words";
import s from "./Belong.module.css";

// The church at worship, most of it at the seventh anniversary. `at` keeps the
// people in sight, and clear of the card where the picture allows. `phone` moves
// in closer there, to that spot, to lift their faces above the card.
const slides: { image: string; at: string; phone?: string }[] = [
  { image: "hall", at: "50% 65%" },
  { image: "praise", at: "72% 30%" },
  { image: "choir", at: "64% 25%" },
  { image: "girls", at: "51% 100%", phone: "68% 100%" },
  { image: "prayer", at: "58% 35%" },
  { image: "clapping", at: "72% 35%" },
  { image: "ministry", at: "54% 20%" },
];
const EVERY = 6000;

/** Pictures of the church across the screen, one melting into the next, and a
    card to join a group or to serve. */
export default function Belong() {
  const [at, setAt] = useState(0);
  // Later ones are only fetched once their turn is near.
  const [upTo, setUpTo] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const go = (to: number) => {
    setAt(to);
    setUpTo((n) => Math.max(n, to + 1));
  };

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      setSeen(e.isIntersecting);
      if (e.isIntersecting) setUpTo((n) => Math.max(n, 1));
    });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => go((at + 1) % slides.length), EVERY);
    return () => clearTimeout(timer);
  }, [at, seen, paused]);

  return (
    <section ref={ref} className={s.belong} aria-labelledby="belong-title">
      <div className={s.slides} aria-hidden="true">
        {slides.map(({ image, at: focus, phone }, i) => (
          <div
            key={image}
            data-on={i === at || undefined}
            data-near={phone && ""}
          >
            {i <= upTo && (
              <Image
                src={`/images/connect/${image}.webp`}
                alt=""
                fill
                quality={90}
                // They fill a tall space: far wider than the screen on phones.
                sizes="(max-width: 767px) 330vw, (max-width: 991px) 170vw, 100vw"
                style={{ "--at": focus, "--phone": phone } as CSSProperties}
              />
            )}
          </div>
        ))}
      </div>

      <div className={s.card} data-reveal-each="">
        <p className={s.label}>Get connected</p>
        <h2 id="belong-title" data-reveal="lines">
          <Words>You were never meant to do life alone.</Words>
        </h2>
        <p>
          Find your people in one of our groups, or use your gifts in serving on
          a team.
        </p>
        <div className={s.buttons}>
          <Link
            href="/get-involved#connect"
            className={`ink ${s.button} ${s.solid}`}
          >
            Connect <Chevron />
          </Link>
          <Link href="/get-involved#serve" className={`ink ${s.button}`}>
            Serve <Chevron />
          </Link>
        </div>
      </div>

      <div className={s.controls} role="group" aria-label="Pictures">
        {slides.map(({ image }, i) => (
          <button
            key={image}
            type="button"
            className={s.mark}
            aria-label={`Picture ${i + 1} of ${slides.length}`}
            aria-current={i === at || undefined}
            data-run={(!paused && seen) || undefined}
            onClick={() => go(i)}
          >
            <i />
          </button>
        ))}
        <button
          type="button"
          className={s.pause}
          aria-label={paused ? "Play the pictures" : "Pause the pictures"}
          onClick={() => setPaused(!paused)}
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path
              d={
                paused ? "M4 2.5v11l9-5.5Z" : "M4 3h2.8v10H4zM9.2 3H12v10H9.2z"
              }
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
