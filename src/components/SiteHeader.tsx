"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import Menu from "./Menu";
import s from "./Hero.module.css";

/** The top bar and menu for inner pages (the home page has its own, which
    also runs the loader and the sound). A page can put its own action beside
    Menu in place of Join Online. */
export default function SiteHeader({ action }: { action?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const raf = requestAnimationFrame(() => {
      onScroll();
      setYear(new Date().getFullYear());
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  return (
    <>
      <header
        className={`${s.top} ${s.in} ${scrolled && !open ? s.scrolled : ""}`}
      >
        <div className={s.frame}>
          <Link
            href="/"
            className={s.logo}
            aria-label={`${site.name}, home`}
          >
            <Image
              src="/brand/hn-logo.png"
              alt=""
              width={440}
              height={220}
              loading="eager"
            />
          </Link>
          <div className={s.actions}>
            <div className={s.join}>
              {action ?? (
                <a
                  className={s.edgeLink}
                  href={site.joinOnline}
                  target="_blank"
                  rel="noopener"
                >
                  Join Online
                </a>
              )}
            </div>
            <button
              ref={buttonRef}
              type="button"
              className={`${s.edgeLink} ${s.menuBtn}`}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => (open ? close() : setOpen(true))}
              onPointerEnter={() => setIntent(true)}
              onFocus={() => setIntent(true)}
            >
              <span
                className={`${s.burger} ${open ? s.burgerX : ""}`}
                aria-hidden="true"
              >
                <i />
                <i />
              </span>
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>
      <Menu
        open={open}
        onClose={close}
        toggleRef={buttonRef}
        year={year}
        ready={false}
        eager={intent}
      />
    </>
  );
}
