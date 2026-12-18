"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { site } from "@/lib/site";
import s from "./Menu.module.css";

const HeartbeatMark = dynamic(() => import("./HeartbeatMark"), { ssr: false });

type Props = {
  open: boolean;
  onClose: () => void;
  /** The Menu/Close button, kept in the Tab loop while the menu is open. */
  toggleRef: React.RefObject<HTMLButtonElement | null>;
};

const items = site.menu;
const N = items.length;
const VISIBLE = 3.6; // items shown above and below the middle one

/** Signed distance from a to b round a loop of n, in (-n/2, n/2]. */
function loopDelta(a: number, n: number) {
  return ((((a + n / 2) % n) + n) % n) - n / 2;
}

export default function Menu({ open, onClose, toggleRef }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const zeroProgress = useRef(0);

  // pos: the item in the middle, as a float so the wheel glides between items.
  const pos = useRef(0);
  const target = useRef(0);
  const [active, setActive] = useState(0);

  // ---------- draw the wheel ----------
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      pos.current += (target.current - pos.current) * 0.12;
      if (Math.abs(target.current - pos.current) < 0.0005) pos.current = target.current;
      const itemH = listRef.current?.firstElementChild?.getBoundingClientRect().height ?? 60;
      linkRefs.current.forEach((a, i) => {
        const li = a?.parentElement;
        if (!li) return;
        const d = loopDelta(i - pos.current, N);
        const far = Math.abs(d);
        li.style.transform = `translate3d(0, ${(d * itemH).toFixed(2)}px, 0)`;
        li.style.opacity = far > VISIBLE ? "0" : String(Math.max(0, 1 - Math.max(0, far - 1) * 0.32));
        li.style.visibility = far > VISIBLE + 0.5 ? "hidden" : "visible";
      });
      const mid = ((Math.round(pos.current) % N) + N) % N;
      setActive((prev) => (prev === mid ? prev : mid));
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // ---------- move the wheel: mouse wheel, drag, arrow keys ----------
  useEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    if (!root) return;

    let wheelAcc = 0;
    let lastStep = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelAcc += e.deltaY;
      const now = performance.now();
      if (Math.abs(wheelAcc) > 30 && now - lastStep > 120) {
        target.current += Math.sign(wheelAcc);
        wheelAcc = 0;
        lastStep = now;
      }
    };

    let dragY: number | null = null;
    let dragStart = 0;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      dragY = e.clientY;
      dragStart = target.current;
      moved = false;
    };
    const onMove = (e: PointerEvent) => {
      if (dragY === null) return;
      const itemH = listRef.current?.firstElementChild?.getBoundingClientRect().height ?? 60;
      const dy = e.clientY - dragY;
      if (Math.abs(dy) > 6) moved = true;
      target.current = dragStart - dy / itemH;
    };
    const onUp = () => {
      if (dragY === null) return;
      dragY = null;
      target.current = Math.round(target.current);
    };
    // A drag shouldn't also count as a click on a link.
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        target.current = Math.round(target.current) + 1;
        linkRefs.current[(((Math.round(target.current) % N) + N) % N)]?.focus({ preventScroll: true });
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        target.current = Math.round(target.current) - 1;
        linkRefs.current[(((Math.round(target.current) % N) + N) % N)]?.focus({ preventScroll: true });
      }
      // Keep Tab inside the menu and the Close button.
      if (e.key === "Tab") {
        const els = [toggleRef.current, ...root.querySelectorAll<HTMLElement>("a")].filter(
          Boolean,
        ) as HTMLElement[];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    root.addEventListener("click", onClickCapture, true);
    window.addEventListener("keydown", onKey);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, toggleRef]);

  // ---------- open: start on Home, lock the page, focus the middle item ----------
  useEffect(() => {
    document.body.classList.toggle("no-scroll", open);
    if (!open) return;
    pos.current = target.current = 0;
    linkRefs.current[0]?.focus({ preventScroll: true });
    return () => document.body.classList.remove("no-scroll");
  }, [open]);

  // Tabbing onto an item turns the wheel to it.
  const onItemFocus = (i: number) => {
    const d = loopDelta(i - target.current, N);
    target.current = Math.round(target.current + d);
  };

  return (
    <div
      id="site-menu"
      ref={rootRef}
      className={`${s.menu} ${open ? s.open : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      hidden={!open}
    >
      {/* Faint ring from the logo, filling the right side. */}
      <svg className={s.bgShape} viewBox="0 0 1000 1000" aria-hidden="true">
        <path
          d="M610.3 135.5 A400 400 0 1 1 389.7 135.5 L420.1 241.2 A290 290 0 1 0 579.9 241.2 Z"
          fill="white"
          fillOpacity="0.045"
        />
        <path d="M470 -400 H530 V560 H470 Z" fill="white" fillOpacity="0.045" />
      </svg>

      <div className={s.mark}>
        {open && <HeartbeatMark progressRef={zeroProgress} started variant="menu" />}
        <div className={s.markFade} />
      </div>

      <div className={s.content}>
        <nav className={s.wheel} aria-label="Main">
          <ul ref={listRef} className={s.list}>
            {items.map((item, i) => (
              <li key={item.label} className={s.item}>
                <a
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  href={item.href}
                  className={`${s.link} ${i === active ? s.active : ""}`}
                  aria-current={item.href === "/" ? "page" : undefined}
                  onFocus={() => onItemFocus(i)}
                  onClick={() => {
                    if (item.href === "/") onClose();
                  }}
                  draggable={false}
                >
                  {item.label}
                  {"tag" in item && <span className={s.tag}>{item.tag}</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.contact}>
          <div className={s.contactItem}>
            <span className={s.contactLabel}>Join us online</span>
            <a href={site.joinOnline} target="_blank" rel="noopener" className={s.contactLink}>
              Watch the live stream
            </a>
          </div>
          <div className={s.contactItem}>
            <span className={s.contactLabel}>Follow us</span>
            <span className={s.contactRow}>
              {site.socials.map((so) => (
                <a key={so.label} href={so.href} target="_blank" rel="noopener" className={s.contactLink}>
                  {so.label}
                </a>
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
