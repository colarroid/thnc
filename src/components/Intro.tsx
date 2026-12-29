"use client";

import { Fragment, useEffect, useRef } from "react";
import { Montserrat } from "next/font/google";
import Image from "next/image";
import { site } from "@/lib/site";
import HarvestMark from "./HarvestMark";
import IntroFilm from "./IntroFilm";
import s from "./Intro.module.css";

// *Starred* words are set in bold.
const STATEMENT =
  "An apostolic church that equips and disciples every believer to be *sent*; with a *call*, a *voice*, and a *gift* into all spheres of influence, building homes and shaping nations so that no one is left behind.";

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
const TITLE = STATEMENT.replaceAll("*", "");
let n = 0;
let bold = false;
const letters = STATEMENT.split(" ").map((w) =>
  [...w].flatMap((ch) => {
    if (ch !== "*") return { ch, bold, i: n++ };
    bold = !bold;
    return [];
  }),
);
const COUNT = n;

// Each letter takes this many letters' worth of scrolling to light up.
const SOFT = 5;

// The letters and the film trail the scroll, catching up over this long.
const TRAIL_MS = 600;

// Once open, the film stays pinned for this much more scrolling (in screens)
// before the next section comes up.
const FILM_HOLD = 0.35;

// Hidden until this section has its own film: the year's theme then stands
// alone. Set to true to bring the film, and its opening on scroll, back.
const SHOW_FILM: boolean = false;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * "/ Who we are": a large serif statement whose letters light up, one
 * after another, as it scrolls through the screen; the church's mission and a
 * link; then the theme of the year, which the film
 * covers as it opens from a small frame to the full width (on small screens
 * the film comes up below it instead).
 * Sizes, spacing and scroll timing follow the reference site.
 */
export default function Intro() {
  const sectionRef = useRef<HTMLElement>(null);
  const holdRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLParagraphElement>(null);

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
      }
      if (wide.matches && SHOW_FILM) {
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

  return (
    <section ref={sectionRef} className={s.intro} aria-labelledby="intro-title">
      <div className={s.grid}>
        <div className={s.main}>
          <div ref={holdRef} className={s.hold}>
            <div ref={headRef} className={s.head}>
              <p className={s.label} data-reveal="fade">
                / Who we are
              </p>
              <h2 id="intro-title" className={s.title} aria-label={TITLE}>
                {letters.map((word, w) => (
                  <Fragment key={w}>
                    <span className={s.word} aria-hidden="true">
                      {word.map(({ ch, bold, i }) => (
                        <span
                          key={i}
                          className={bold ? s.bold : undefined}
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

        <div ref={reelRef} className={`${s.reel} ${SHOW_FILM ? "" : s.alone}`}>
          <div className={s.frame}>
            <div className={s.wait}>
              <div ref={themeRef} className={s.theme}>
                <p className={montserrat.className}>2027 our year of</p>
                <HarvestMark plain />
              </div>
            </div>
            {/* Only a picture until this section has its own film (give it a src). */}
            {SHOW_FILM && (
              <IntroFilm
                poster="/images/supernatural-harvest.jpg"
                alt="Pastor ImisiOluwa Owolabi preaching on Supernatural Harvest"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
