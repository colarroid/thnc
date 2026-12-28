"use client";

import { Fragment, useEffect, useRef } from "react";
import { Montserrat } from "next/font/google";
import Image from "next/image";
import { site } from "@/lib/site";
import HarvestMark from "./HarvestMark";
import s from "./Intro.module.css";

const TITLE =
  "A people sent to impact lives, transform nations, and redefine what it means to worship.";

const BODY = [
  "Our mission is to equip, disciple, and send believers into every sphere of influence, transforming lives and shaping nations with the message of Hope, Love, and Christ.",
  "We are an apostolic church, committed to nurturing individuals in their faith journey. With the help of the Holy Spirit, we develop people to their full potential, whether in relationships, leadership, or ministry. We believe that no one is without a call, a voice, or a gift and that every believer is sent to make an impact.",
  "Rooted in the vision of translating the gospel in powerful ways so no one is left behind, we are building more than a church. We are building a home, a family, and a nation of hope.",
  "Join us and be part of something greater.",
];

// Matches the top line of the year's lettering, for the line above it.
const montserrat = Montserrat({ subsets: ["latin"], weight: "700" });

const learnMore =
  site.menu.find((m) => m.label === "About Hope Nation")?.href ?? "/";

// The title, letter by letter (words kept whole so lines never break mid-word).
const words = TITLE.split(" ");
let n = 0;
const letters = words.map((w) => [...w].map((ch) => ({ ch, i: n++ })));
const COUNT = n;

// Each letter takes this many letters' worth of scrolling to light up.
const SOFT = 5;

// The letters and the film trail the scroll, catching up over this long.
const TRAIL_MS = 600;

// Once open, the film stays pinned for this much more scrolling (in screens)
// before the next section comes up.
const FILM_HOLD = 0.35;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * "/ We are a movement": a large serif statement whose letters light up, one
 * after another, as it scrolls through the screen; the church's mission and a
 * link; then the theme of the year, which the film covers as it opens from a small frame to the full width.
 * Sizes, spacing and scroll timing follow the reference site.
 */
export default function Intro() {
  const sectionRef = useRef<HTMLElement>(null);
  const holdRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLParagraphElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // ---------- scrolling ----------
  useEffect(() => {
    const section = sectionRef.current;
    const hold = holdRef.current;
    const head = headRef.current;
    const figure = figureRef.current;
    const reel = reelRef.current;
    const theme = themeRef.current;
    if (!section || !hold || !head || !figure || !reel || !theme) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.style.setProperty("--lit", String(COUNT - 1 + SOFT));
      return;
    }
    const wide = window.matchMedia("(min-width: 992px)");
    const trail = {
      lit: { now: 0, from: 0, goal: 0, since: 0 },
      film: { now: 0, from: 0, goal: 0, since: 0 },
    };
    let raf = 0;
    let last = 0;
    const set = (name: string, value: number, digits = 4) =>
      section.style.setProperty(name, value.toFixed(digits));

    // The year's theme comes up once it is this far up the screen, and again
    // after it has gone back below it.
    const grow = (top: number, at: number) => {
      const vh = window.innerHeight;
      if (top < vh * at) theme.dataset.grown = "";
      else if (top > vh) delete theme.dataset.grown;
    };

    const frame = (now: number) => {
      raf = 0;
      // While the page keeps moving, the goal changes on every frame. Each new
      // chase counts from the frame before, so it always gains some ground.
      const before = now - last < 100 ? last : now - 16;
      last = now;
      const vh = window.innerHeight;
      const h = hold.getBoundingClientRect();
      const goal = {
        // From the block's top reaching mid-screen until its bottom does.
        lit: clamp((vh * 0.5 - h.top) / h.height),
        film: 1,
      };
      let filmFloor = 0;
      if (wide.matches) {
        // The title drifts down its block, so it lingers on screen.
        const drift = clamp((vh - h.top) / (h.height + vh * 0.5));
        set("--drift", drift * (h.height - head.offsetHeight), 1);
        const f = reel.getBoundingClientRect();
        const past = vh * 0.24 - f.top;
        const opening = f.height - vh * (0.64 + FILM_HOLD);
        grow(f.top, 0.55);
        goal.film = clamp(past / opening);
        // However fast the scroll, it is fully open by the end of the hold.
        filmFloor = clamp((past - opening) / (vh * FILM_HOLD));
      } else {
        grow(theme.getBoundingClientRect().top, 0.8);
      }
      // The picture opens up from the bottom: from its top entering the screen
      // until nearly all of it is showing.
      const b = figure.getBoundingClientRect();
      set("--open", clamp((vh - b.top) / (b.height * 0.95)));
      let moving = false;
      for (const key of ["lit", "film"] as const) {
        const v = trail[key];
        if (v.goal !== goal[key])
          Object.assign(v, { from: v.now, goal: goal[key], since: before });
        const t = clamp((now - v.since) / TRAIL_MS);
        v.now = v.from + (v.goal - v.from) * (1 - (1 - t) ** 4);
        if (t < 1) moving = true;
      }
      set("--lit", trail.lit.now * (COUNT - 1 + SOFT), 2);
      set("--film", Math.max(trail.film.now, filmFloor));
      if (moving) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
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

  // ---------- the film: fetched as it gets near, played while on screen ----------
  useEffect(() => {
    const v = videoRef.current;
    const reel = reelRef.current;
    if (!v || !reel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        v.preload = "auto";
        near.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(reel);
    let onScreen = false;
    const sync = () => {
      if (onScreen && !document.hidden) void v.play().catch(() => {});
      else v.pause();
    };
    const seen = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    seen.observe(reel);
    document.addEventListener("visibilitychange", sync);
    return () => {
      near.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="discover"
      className={s.intro}
      aria-labelledby="intro-title"
    >
      <div className={s.grid}>
        <div className={s.main}>
          <div ref={holdRef} className={s.hold}>
            <div ref={headRef} className={s.head}>
              <p className={s.label} data-reveal="fade">
                / We are a movement
              </p>
              <h2 id="intro-title" className={s.title} aria-label={TITLE}>
                {letters.map((word, w) => (
                  <Fragment key={w}>
                    <span className={s.word} aria-hidden="true">
                      {word.map(({ ch, i }) => (
                        <span
                          key={i}
                          style={{ "--i": i } as React.CSSProperties}
                        >
                          {ch}
                        </span>
                      ))}
                    </span>
                    {w < letters.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </h2>
            </div>
          </div>

          <div className={s.line} data-reveal="grow" aria-hidden="true" />

          <div className={s.lower}>
            <div className={s.body} data-reveal-each="">
              {BODY.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <a
                className={s.more}
                href={learnMore}
                target="_blank"
                rel="noopener"
              >
                Learn more
              </a>
            </div>

            <figure ref={figureRef} className={s.figure}>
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

        <div ref={reelRef} className={s.reel}>
          <div className={s.frame}>
            <div ref={themeRef} className={s.theme}>
              <p className={montserrat.className}>2027 our year of</p>
              <HarvestMark />
            </div>
            <div className={s.film}>
              <video
                ref={videoRef}
                src="/video/hero.mp4"
                poster="/video/hero-poster.jpg"
                muted
                loop
                playsInline
                preload="none"
                aria-label="Scenes from worship at The Hope Nation Church"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
