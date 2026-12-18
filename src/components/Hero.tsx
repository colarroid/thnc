"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { site } from "@/lib/site";
import { startPad } from "@/lib/ambientPad";
import Menu from "./Menu";
import s from "./Hero.module.css";

// three.js only runs in the browser.
const HeartbeatMark = dynamic(() => import("./HeartbeatMark"), { ssr: false });

const LOADER_MS = 1900;
const WORD_MS = 2600;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);

  // ---------- loader: counts 00 to 100, once per visit ----------
  const [count, setCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  // Read in the browser when the loader ends, so it is always this year.
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    const seen = sessionStorage.getItem("thnc-intro") === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = seen || reduce ? 350 : LOADER_MS;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - t, 2.2)) * 100));
      if (t < 1) raf = requestAnimationFrame(step);
      else {
        sessionStorage.setItem("thnc-intro", "1");
        setYear(new Date().getFullYear());
        setLoaded(true);
        window.setTimeout(() => setLoaderGone(true), 900);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ---------- changing word ----------
  const [word, setWord] = useState(0);
  useEffect(() => {
    if (!loaded) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setWord((w) => (w + 1) % site.heroWords.length), WORD_MS);
    return () => window.clearInterval(id);
  }, [loaded]);

  // ---------- scroll progress through the pinned hero ----------
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? Math.min(Math.max(-r.top / run, 0), 1) : 0;
      progressRef.current = p;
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // ---------- bottom right: sound ----------
  const [soundOn, setSoundOn] = useState(false);
  const padRef = useRef<ReturnType<typeof startPad>>(null);
  const toggleSound = () => {
    if (soundOn) {
      padRef.current?.stop();
      padRef.current = null;
      setSoundOn(false);
    } else {
      padRef.current = startPad();
      setSoundOn(Boolean(padRef.current));
    }
  };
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
          <div className={s.loaderCount}>{String(count).padStart(2, "0")}</div>
        </div>
      )}

      {/* ---------------- top edge (always on screen) ---------------- */}
      <header className={`${s.top} ${loaded ? s.in : ""}`}>
        <button
          ref={menuButtonRef}
          type="button"
          className={`${s.edgeLink} ${s.menuBtn}`}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <Link href="/" className={s.logo} aria-label={`${site.name}, home`} onClick={() => setMenuOpen(false)}>
          <Image src="/brand/HH-logo-white.png" alt="" width={530} height={240} priority />
        </Link>

        <a className={`${s.edgeLink} ${s.join}`} href={site.joinOnline} target="_blank" rel="noopener">
          Join Online
        </a>
      </header>

      <Menu open={menuOpen} onClose={closeMenu} toggleRef={menuButtonRef} />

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
          {/* Plain background for now: set --hero-image on .hero to add the photo. */}
          <div className={s.bg} aria-hidden="true" />
          <div className={s.shade} aria-hidden="true" />

          <div className={s.mark}>
            <HeartbeatMark progressRef={progressRef} started={loaded} />
          </div>

          <div className={s.copy}>
            <div className={`${s.copyIn} ${loaded ? s.in : ""}`}>
              <h1 id="hero-title" className="sr-only">
                {site.name} is a home for {site.heroWords.join(", ").toLowerCase()}.
              </h1>
              <p className={s.label} aria-hidden="true">
                {site.name} is a home for
              </p>
              <div className={s.words} aria-hidden="true">
                {site.heroWords.map((w, i) => (
                  <span key={w} className={`${s.word} ${i === word ? s.wordOn : ""}`}>
                    {[...w].map((ch, j) => (
                      <span key={j} style={{ "--j": j } as React.CSSProperties}>
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </div>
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
