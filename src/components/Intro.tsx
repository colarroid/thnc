"use client";

import { Fragment, useEffect, useRef } from "react";
import { Montserrat } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import HarvestMark, { regrow } from "./HarvestMark";
import { Chevron } from "./heroButton";
import IntroFilm from "./IntroFilm";
import h from "./Hero.module.css";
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

// Once open, the film stays pinned for this much more scrolling (in screens)
// before the next section comes up.
const FILM_HOLD = 0.35;

// Hidden until this section has its own film: the year's theme then stands
// alone. Set to true to bring the film, and its opening on scroll, back.
const SHOW_FILM: boolean = false;

// While it is on the screen, the theme's lettering grows again this often.
const REGROW_MS = 5000;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * "/ Who we are": a large serif statement whose letters light up, one after
 * another, as it is scrolled up the screen; the church's mission, a link and a
 * picture; then the theme of the year, which the film (when there is one)
 * covers as it opens from a small frame to the full width.
 */
export default function Intro() {
  const sectionRef = useRef<HTMLElement>(null);
  const holdRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLParagraphElement>(null);

  // ---------- scrolling ----------
  useEffect(() => {
    const section = sectionRef.current;
    const hold = holdRef.current;
    const reel = reelRef.current;
    const theme = themeRef.current;
    if (!section || !hold || !reel || !theme) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = window.matchMedia("(min-width: 992px)");
    const letters = hold.querySelectorAll<HTMLElement>("[data-letter]");
    let lit = 0;
    let raf = 0;
    let growing = 0;

    const frame = () => {
      raf = 0;
      // Read everything first, then change what has changed.
      const vh = window.innerHeight;
      const held = hold.getBoundingClientRect();
      const themeEnd = theme.getBoundingClientRect().bottom;
      const top = (
        SHOW_FILM && wide.matches ? reel : theme
      ).getBoundingClientRect().top;

      // From the statement coming well into the screen until it is mid-screen.
      const seen = clamp((vh * 0.8 - held.top) / (held.height + vh * 0.25));
      const goal = Math.round(seen * COUNT);
      for (; lit < goal; lit++) letters[lit].dataset.lit = "";
      for (; lit > goal; lit--) delete letters[lit - 1].dataset.lit;

      // The year's theme comes up once it is this far up the screen, and again
      // after it has gone back below it.
      if (top < vh * (SHOW_FILM && wide.matches ? 0.55 : 0.8))
        theme.dataset.grown = "";
      else if (top > vh) delete theme.dataset.grown;

      const showing = "grown" in theme.dataset && themeEnd > 0;
      if (showing && !growing)
        growing = window.setInterval(() => {
          if (!document.hidden) regrow(theme);
        }, REGROW_MS);
      else if (!showing && growing) {
        clearInterval(growing);
        growing = 0;
      }

      if (SHOW_FILM && wide.matches) {
        const opening = reel.offsetHeight - vh * (0.64 + FILM_HOLD);
        const film = clamp((vh * 0.24 - top) / opening);
        section.style.setProperty("--film", film.toFixed(4));
      }
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(frame);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(growing);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} className={s.intro} aria-labelledby="intro-title">
      <div className={s.grid}>
        <div className={s.main}>
          <div ref={holdRef} className={s.hold}>
            <div>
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
                          data-letter=""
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
            {/* The film covers this spot, so the button needs a new place once
                it is back. */}
            {!SHOW_FILM && (
              <p className={s.pick} data-reveal="">
                <Link
                  className={`ink ${h.button} ${h.solid}`}
                  href="/promise-of-the-year"
                >
                  Pick Your Promise <Chevron />
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
