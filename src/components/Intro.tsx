"use client";

import { Fragment, useEffect, useRef } from "react";
import Image from "next/image";
import { site } from "@/lib/site";
import s from "./Intro.module.css";

const TITLE =
  "A people sent to impact lives, transform nations, and redefine what it means to worship.";

const BODY = [
  "Our mission is to equip, disciple, and send believers into every sphere of influence, transforming lives and shaping nations with the message of Hope, Love, and Christ.",
  "We are an apostolic church, committed to nurturing individuals in their faith journey. With the help of the Holy Spirit, we develop people to their full potential, whether in relationships, leadership, or ministry. We believe that no one is without a call, a voice, or a gift and that every believer is sent to make an impact.",
  "Rooted in the vision of translating the gospel in powerful ways so no one is left behind, we are building more than a church. We are building a home, a family, and a nation of hope.",
  "Join us and be part of something greater.",
];

const learnMore = site.menu.find((m) => m.label === "About Hope Nation")?.href ?? "/";

// The title, letter by letter (words kept whole so lines never break mid-word).
const words = TITLE.split(" ");
let n = 0;
const letters = words.map((w) => [...w].map((ch) => ({ ch, i: n++ })));
const COUNT = n;

/**
 * "/ We are a movement": a large serif statement whose letters light up, one
 * after another, as it scrolls through the screen; then the church's
 * mission in plain text and a link to learn more.
 */
export default function Intro() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lowerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = titleRef.current;
    const lower = lowerRef.current;
    if (!el || !lower) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--lit", String(COUNT));
      lower.style.setProperty("--r", "1");
      return;
    }
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts as the title comes onto the screen; done when
      // its bottom reaches about 45%.
      const start = vh * 0.98;
      const end = vh * 0.45 - r.height;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      const lit = Math.round(p * (COUNT + 4) * 10) / 10;
      if (lit !== last) {
        last = lit;
        el.style.setProperty("--lit", String(lit));
      }
      // The picture opens up alongside the description: from its top
      // entering the screen until nearly all of it is showing.
      const fig = lower.lastElementChild as HTMLElement;
      const b = fig.getBoundingClientRect();
      const r2 = Math.min(1, Math.max(0, (vh - b.top) / (b.height * 0.95)));
      lower.style.setProperty("--r", r2.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="discover" className={s.intro} aria-labelledby="intro-title">
      <div className={s.inner}>
        <p className={s.label}>/ We are a movement</p>
        <h2 id="intro-title" ref={titleRef} className={s.title} aria-label={TITLE}>
          {letters.map((word, w) => (
            <Fragment key={w}>
              <span className={s.word} aria-hidden="true">
                {word.map(({ ch, i }) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties}>
                    {ch}
                  </span>
                ))}
              </span>
              {w < letters.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h2>

        <div className={s.line} aria-hidden="true" />

        <div ref={lowerRef} className={s.lower}>
          <div className={s.body}>
            {BODY.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
            <a className={s.more} href={learnMore} target="_blank" rel="noopener">
              Learn more
            </a>
          </div>

          <figure className={s.figure}>
            <Image
              src="/images/woman-praying.jpg"
              alt="A woman worshipping with her hands open during a service"
              width={622}
              height={775}
              sizes="(max-width: 767px) 90vw, 40vw"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
