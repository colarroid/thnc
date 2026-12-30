"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Playfair_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { OPENING, playOpening } from "@/lib/opening";
import { site } from "@/lib/site";
import { trackLoading } from "@/lib/siteProgress";
import { useNavBar } from "@/lib/useNavBar";
import { Chevron } from "./heroButton";
import JoinOnline from "./JoinOnline";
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

  // ---------- then the film opens out, from a small window ----------
  const frameRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const [rolling, setRolling] = useState(false);
  const [opened, setOpened] = useState(false);
  useLayoutEffect(() => {
    if (!loaded || !frameRef.current || !filmRef.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cancel = still
      ? undefined
      : playOpening(frameRef.current, filmRef.current);
    const timers = [
      window.setTimeout(() => setRolling(true), still ? 0 : OPENING.shows),
      // What is heavy waits until it is over.
      window.setTimeout(() => setOpened(true), still ? 0 : OPENING.ends + 600),
    ];
    return () => {
      cancel?.();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [loaded]);

  // ---------- whether any of the hero is on screen ----------
  const [heroGone, setHeroGone] = useState(false);
  useEffect(() => {
    if (!sectionRef.current) return;
    const watch = new IntersectionObserver(([e]) =>
      setHeroGone(!e.isIntersecting),
    );
    watch.observe(sectionRef.current);
    return () => watch.disconnect();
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

  // ---------- behind the title: worship film, played while it shows ----------
  // (Visitors who ask for less motion see its first picture instead.)
  const videoRef = useRef<HTMLVideoElement>(null);
  const playing = rolling && !heroGone && !menuOpen;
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

  // ---------- bottom centre: scroll on, to the next section ----------
  const scrollOn = () => document.getElementById("discover")?.scrollIntoView();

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
        className={`${s.top} ${s.late} ${loaded ? s.in : ""} ${menuOpen ? "" : scrolled ? s.scrolled : s.onDark}`}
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

          {/* Right: Join Online or its countdown (not on phones), then Menu. */}
          <div className={s.actions}>
            <div className={s.join}>
              <JoinOnline className={s.edgeLink} />
            </div>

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
        ready={opened}
        eager={menuIntent}
      />

      {/* ---------------- hero ---------------- */}
      <section ref={sectionRef} className={s.hero} aria-labelledby="hero-title">
        <div className={`${s.stage} ${loaded ? s.open : ""}`}>
          <div ref={frameRef} className={s.backdrop} aria-hidden="true">
            <div ref={filmRef} className={s.film}>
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
          </div>

          <h1 id="hero-title" className="sr-only">
            {site.name}
          </h1>

          {/* Rises into view as the film fills the screen. */}
          <div className={`${s.titleBlock} ${s.late} ${loaded ? s.in : ""}`}>
            <p className={`${s.title} ${s.headline} ${playfair.className}`}>
              <span className={s.titleLine}>
                <span>No one is </span>
              </span>
              <span className={s.titleLine}>
                <span>left behind.</span>
              </span>
            </p>
            <div className={s.buttons}>
              <Link
                className={`ink ${s.button} ${s.solid}`}
                href="/plan-your-visit"
              >
                Join in person <Chevron />
              </Link>
              <Link className={`ink ${s.button}`} href={site.joinOnline}>
                Join online <Chevron />
              </Link>
            </div>
          </div>

          {/* ---------------- bottom centre ---------------- */}
          <div className={`${s.scrollWrap} ${s.late} ${loaded ? s.in : ""}`}>
            <button type="button" className={s.scroll} onClick={scrollOn}>
              Scroll down to discover
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
