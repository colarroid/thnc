"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { startPad } from "@/lib/ambientPad";
import { trackLoading } from "@/lib/siteProgress";
import Menu from "./Menu";
import s from "./Hero.module.css";

const LOADER_END = 99; // the count stops here and the site is revealed
const RING_R = 49.5; // progress ring, drawn on the inner circle (viewBox 100)
const RING_LEN = 2 * Math.PI * RING_R;
const SOUND_KEY = "thnc-sound"; // "off" once a visitor turns the sound off

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  // ---------- loader: the share of the site loaded, 00 to 99, then the site shows ----------
  const [count, setCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  // Read in the browser when the loader ends, so it is always this year.
  const [year, setYear] = useState<number | null>(null);
  // Sound is on unless the visitor turned it off on an earlier visit.
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    // The number and the circle both show how much of the site has really
    // loaded. They run smoothly up to it (never past it) and stop at 99.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let real = 0;
    const stopTracking = trackLoading((f) => (real = f));
    let shown = 0;
    let raf = 0;
    const step = () => {
      const target = real * LOADER_END;
      if (reduce) shown = target;
      else if (shown < target) shown = Math.min(target, shown + Math.max(0.3, (target - shown) * 0.08));
      setCount(Math.floor(shown + 1e-6));
      if (shown < LOADER_END) {
        raf = requestAnimationFrame(step);
        return;
      }
      stopTracking();
      setYear(new Date().getFullYear());
      setSoundOn(localStorage.getItem(SOUND_KEY) !== "off");
      setLoaded(true);
      window.setTimeout(() => setLoaderGone(true), 900);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      stopTracking();
    };
  }, []);

  // ---------- the hero holds still while scrolled: --p runs 0 to 1 ----------
  // (It drives the title reveal in CSS. The bottom corners hide once the
  // hero has gone by.)
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      setPastHero(r.bottom < window.innerHeight * 0.6);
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // ---------- banner film: plays while the hero is on screen ----------
  // (Paused when scrolled away, in a background tab, or for visitors who
  // ask for less motion; they see its first frame instead.)
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    const el = sectionRef.current;
    if (!v || !el || !loaded) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = true;
    const sync = () => {
      if (onScreen && !document.hidden && !menuOpen) void v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [loaded, menuOpen]);

  // ---------- bottom right: sound, on unless the visitor turned it off ----------
  const padRef = useRef<ReturnType<typeof startPad>>(null);
  const toggleSound = () => {
    const next = !soundOn;
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    setSoundOn(next);
  };

  // Browsers hold sound back until the visitor first clicks, taps or types,
  // so the music starts then. (Scrolling does not count.)
  const soundBtns = useRef<HTMLButtonElement[]>([]);
  useEffect(() => {
    if (!loaded) return;
    if (!soundOn) {
      padRef.current?.stop();
      padRef.current = null;
      return;
    }
    if (!padRef.current) padRef.current = startPad();
    const pad = padRef.current;
    if (!pad || pad.running) return;
    const wake = (e: Event) => {
      // A first click on the Sound button itself means "off", not "start".
      if (soundBtns.current.some((b) => b?.contains(e.target as Node))) return;
      void pad.resume();
      unbind();
    };
    const events = ["pointerdown", "keydown", "touchend"] as const;
    const unbind = () => events.forEach((t) => window.removeEventListener(t, wake, true));
    events.forEach((t) => window.addEventListener(t, wake, true));
    return unbind;
  }, [loaded, soundOn]);
  useEffect(() => () => padRef.current?.stop(), []);

  // ---------- bottom centre: scroll on ----------
  const scrollOn = () => {
    const el = sectionRef.current;
    if (!el) return;
    window.scrollTo({ top: el.offsetTop + el.offsetHeight, behavior: "smooth" });
  };

  return (
    <>
      {/* ---------------- loader ---------------- */}
      {!loaderGone && (
        <div className={`${s.loader} ${loaded ? s.loaderDone : ""}`} aria-hidden="true">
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
          <div className={s.loaderCount}>{String(count).padStart(2, "0")}</div>
        </div>
      )}

      {/* ---------------- top edge (always on screen) ---------------- */}
      <header className={`${s.top} ${loaded ? s.in : ""}`}>
        <Link href="/" className={s.logo} aria-label={`${site.name}, home`} onClick={() => setMenuOpen(false)}>
          <Image src="/brand/hn-logo.png" alt="" width={440} height={220} priority />
        </Link>

        {/* Right: Join Online (the sound bars on phones), then Menu. */}
        <div className={s.actions}>
          <a className={`${s.edgeLink} ${s.join}`} href={site.joinOnline} target="_blank" rel="noopener">
            Join Online
          </a>

          {/* Phones: the sound bars move up here, in place of Join Online. */}
          <button
            type="button"
            className={`${s.sound} ${s.soundTop} ${soundOn ? "" : s.soundOff}`}
            aria-pressed={soundOn}
            aria-label="Sound"
            onClick={toggleSound}
            ref={(el) => {
              if (el) soundBtns.current[0] = el;
            }}
          >
            <span className={s.bars} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </button>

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
            <span className={`${s.burger} ${menuOpen ? s.burgerX : ""}`} aria-hidden="true">
              <i />
              <i />
            </span>
            {menuOpen ? "Close" : "Menu"}
          </button>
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

      {/* ---------------- bottom corners (over the hero and the menu) ---------------- */}
      <div className={`${s.corners} ${loaded ? s.in : ""} ${pastHero && !menuOpen ? s.away : ""}`}>
        <p className={s.copyright}>
          © {year ?? ""} {site.name}.
        </p>
        <button
          type="button"
          className={`${s.sound} ${soundOn ? "" : s.soundOff}`}
          aria-pressed={soundOn}
          aria-label="Sound"
          onClick={toggleSound}
          ref={(el) => {
            if (el) soundBtns.current[1] = el;
          }}
        >
          <span className={s.edgeText}>Sound</span>
          <span className={s.bars} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
      </div>

      {/* ---------------- hero ---------------- */}
      <section ref={sectionRef} className={s.hero} aria-labelledby="hero-title">
        <div className={s.stage}>
          {/* The banner film, under the site's dark, grainy background. */}
          <div className={s.bg} aria-hidden="true">
            <video
              ref={videoRef}
              className={s.video}
              src="/video/hero.mp4"
              poster="/video/hero-poster.jpg"
              muted
              loop
              playsInline
              preload="auto"
            />
          </div>
          <div className={s.veil} aria-hidden="true" />
          <div className={s.shade} aria-hidden="true" />

          <h1 id="hero-title" className="sr-only">
            {site.name}
          </h1>

          {/* Rises into view as the visitor scrolls, while the hero holds still. */}
          <div className={s.titleBlock}>
            <p className={s.title}>
              <span className={s.titleLine}>
                <span>Redefining the</span>
              </span>
              <span className={s.titleLine}>
                <span>
                  <em>Worship</em> Experience.
                </span>
              </span>
            </p>
            <p className={s.tagline}>
              <span className={s.titleLine}>
                <span>A church for all, where no one is left behind.</span>
              </span>
            </p>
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
