"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { useNavBar } from "@/lib/useNavBar";
import Menu from "./Menu";
import s from "./Hero.module.css";

/** The top bar and menu for inner pages (the home page has its own, which
    also runs the loader). A page can put its own action beside
    Menu in place of Join Online. On a light page, `light` picks the logo with
    dark lettering; the other colours come from data-theme (globals.css). */
export default function SiteHeader({
  action,
  light = false,
}: {
  action?: ReactNode;
  light?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState(false);
  const scrolled = useNavBar();
  const [year, setYear] = useState<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setYear(new Date().getFullYear()));
    return () => cancelAnimationFrame(raf);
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
          <Link href="/" className={s.logo} aria-label={`${site.name}, home`}>
            <Image
              src={light ? "/brand/hn-logo-dark.png" : "/brand/hn-logo.png"}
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
