"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Playfair_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { startGlide, type Glide } from "@/lib/glide";
import { trackLoading } from "@/lib/siteProgress";
import { useNavBar } from "@/lib/useNavBar";
import { Chevron } from "./heroButton";
import Menu from "./Menu";
import s from "./Hero.module.css";

// The title's face, loaded only where the hero is.
const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

const LOADER_END = 99; // the count stops here and the site is revealed
const RING_R = 49.5; // progress ring, drawn on the inner circle (viewBox 100)
const RING_LEN = 2 * Math.PI * RING_R;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  // ---------- loader: the share of the site loaded, 00 to 99, then the site shows ----------
  const [count, setCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  // Read in the browser when the loader ends, so it is always this year.
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    // The number and the circle both show how much of the site has really
    // loaded. They run smoothly up to it (never past it) and stop at 99.
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let real = 0;
    const stopTracking = trackLoading((f) => (real = f));
    let shown = 0;
    let raf = 0;
    const step = () => {
      const target = real * LOADER_END;
      if (reduce) shown = target;
      else if (shown < target)
        shown = Math.min(
          target,
          shown + Math.max(0.3, (target - shown) * 0.08),
        );
      setCount(Math.floor(shown + 1e-6));
      if (shown < LOADER_END) {
        raf = requestAnimationFrame(step);
        return;
      }
      stopTracking();
      setYear(new Date().getFullYear());
      setLoaded(true);
      window.setTimeout(() => setLoaderGone(true), 900);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      stopTracking();
    };
  }, []);

  // ---------- scrolling on: the opening fades ----------
  // --h runs 0 to 1 over the first screen scrolled, holding for a sixth of it
  // and then gathering pace; CSS lifts and fades the title with it.
  const [heroGone, setHeroGone] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = -el.getBoundingClientRect().top;
      const p = (top / window.innerHeight) * 1.2 - 0.2;
      const h = Math.min(1, Math.max(0, p)) ** 2;
      el.style.setProperty("--h", h.toFixed(4));
      setHeroGone(h >= 1);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ---------- top left: menu ----------
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuIntent, setMenuIntent] = useState(false);

  // ---------- top edge: a frosted bar once the page is scrolled ----------
  const scrolled = useNavBar();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // ---------- the page glides after the wheel, except under the menu ----------
  const glideRef = useRef<Glide>(null);
  useEffect(() => {
    if (!loaded || menuOpen) return;
    const glide = startGlide(() => !!document.querySelector("dialog[open]"));
    glideRef.current = glide;
    return () => {
      glide.stop();
      glideRef.current = null;
    };
  }, [loaded, menuOpen]);

  // ---------- behind the title: worship film, played while it shows ----------
  // (Visitors who ask for less motion see its first picture instead.)
  const videoRef = useRef<HTMLVideoElement>(null);
  const playing = loaded && !heroGone && !menuOpen;
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sync = () => {
      if (document.hidden) v.pause();
      else void v.play().catch(() => {});
    };
    // Phones saving power refuse to start a film until the screen is touched.
    const nudge = () => {
      if (v.paused) sync();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("touchend", nudge, { passive: true });
    return () => {
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("touchend", nudge);
      v.pause();
    };
  }, [playing]);

  // ---------- bottom centre: scroll on, to the introduction ----------
  const scrollOn = () => {
    const intro = document.getElementById("discover");
    if (!intro) return;
    glideRef.current?.to(intro.getBoundingClientRect().top + window.scrollY);
  };

  return (
    <>
      {/* ---------------- loader ---------------- */}
      {!loaderGone && (
        <div
          className={`${s.loader} ${loaded ? s.loaderDone : ""}`}
          aria-hidden="true"
        >
          <div className={s.loaderGlow} />
          <div className={s.loaderRings}>
            <span />
            <span />
            <span />
            <span />
          </div>
          {/* Fills clockwise from the top: the same share of the circle as the count (50 = half). */}
          <svg className={s.loaderProgress} viewBox="0 0 100 100">
            <path
              d={`M50 ${50 - RING_R} A${RING_R} ${RING_R} 0 1 1 49.99 ${50 - RING_R}`}
              strokeDasharray={RING_LEN}
              strokeDashoffset={RING_LEN * (1 - count / 100)}
            />
          </svg>
          {/* The church mark, breathing while the site loads. */}
          <Image
            className={s.loaderMark}
            src="/brand/favicon.png"
            alt=""
            width={115}
            height={100}
            priority
          />
        </div>
      )}

      {/* ---------------- top edge (always on screen) ---------------- */}
      <header
        data-theme="light"
        className={`${s.top} ${loaded ? s.in : ""} ${menuOpen ? "" : scrolled ? s.scrolled : s.onDark}`}
      >
        {/* Clear, in white, over the film; a light frosted bar once scrolled. */}
        <div className={s.frame}>
          <Link
            href="/"
            className={s.logo}
            aria-label={`${site.name}, home`}
            onClick={() => setMenuOpen(false)}
          >
            <Image
              src="/brand/hn-logo-dark.png"
              alt=""
              width={440}
              height={220}
              priority
            />
            <Image
              className={s.logoWhite}
              src="/brand/hn-logo.png"
              alt=""
              width={440}
              height={220}
              priority
            />
          </Link>

          {/* Right: Join Online (not on phones), then Menu. */}
          <div className={s.actions}>
            <a
              className={`${s.edgeLink} ${s.join}`}
              href={site.joinOnline}
              target="_blank"
              rel="noopener"
            >
              Join Online
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              className={`${s.edgeLink} ${s.menuBtn}`}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              onPointerEnter={() => setMenuIntent(true)}
              onFocus={() => setMenuIntent(true)}
            >
              <span
                className={`${s.burger} ${menuOpen ? s.burgerX : ""}`}
                aria-hidden="true"
              >
                <i />
                <i />
              </span>
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <Menu
        open={menuOpen}
        onClose={closeMenu}
        toggleRef={menuButtonRef}
        year={year}
        ready={loaded}
        eager={menuIntent}
      />

      {/* ---------------- hero ---------------- */}
      {/* The opening holds still and fades as the visitor scrolls, while the
          introduction (Intro.tsx) comes up over it. */}
      <section ref={sectionRef} className={s.hero} aria-labelledby="hero-title">
        <div className={s.stage} inert={heroGone}>
          <div className={s.backdrop} aria-hidden="true">
            {/* Its first picture is behind it, in the CSS. Upright phones get
                their own cut, framed on the people in each shot. */}
            <video ref={videoRef} muted loop playsInline preload="metadata">
              <source
                src="/video/hero-phone.mp4"
                type="video/mp4"
                media="(max-width: 767px) and (orientation: portrait)"
              />
              <source src="/video/hero.mp4" type="video/mp4" />
            </video>
          </div>

          <h1 id="hero-title" className="sr-only">
            {site.name}
          </h1>

          {/* Rises into view as the loader clears. */}
          <div className={`${s.titleBlock} ${loaded ? s.in : ""}`}>
            <p className={s.tagline}>
              <span className={s.titleLine}>
                <span>A church for all,</span>
              </span>
              <span className={s.titleLine}>
                <span>where no one is left behind.</span>
              </span>
            </p>
            <p className={`${s.title} ${playfair.className}`}>
              <span className={s.titleLine}>
                <span>Redefining the</span>
              </span>
              <span className={s.titleLine}>
                <span>Worship Experience.</span>
              </span>
            </p>
            <div className={s.buttons}>
              <a
                className={`ink ${s.button} ${s.solid}`}
                href={site.contact.map}
                target="_blank"
                rel="noopener"
              >
                Join in Person <Chevron />
              </a>
              <a
                className={`ink ${s.button}`}
                href={site.joinOnline}
                target="_blank"
                rel="noopener"
              >
                Watch Now <Chevron />
              </a>
            </div>
          </div>

          {/* ---------------- bottom centre ---------------- */}
          <div className={`${s.scrollWrap} ${loaded ? s.in : ""}`}>
            <button type="button" className={s.scroll} onClick={scrollOn}>
              Scroll down to discover
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
