"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { currentFor, isOff, site } from "@/lib/site";
import s from "./Menu.module.css";

const BibleScene = dynamic(() => import("./BibleScene"), { ssr: false });

type Props = {
  open: boolean;
  onClose: () => void;
  /** The Menu/Close button, kept in the Tab loop while the menu is open. */
  toggleRef: React.RefObject<HTMLButtonElement | null>;
  /** This year, read in the browser (blank until then). */
  year: number | null;
  /** The site is showing: the Bible may be prepared in the background. */
  ready: boolean;
  /** The visitor is pointing at the Menu button: prepare it now. */
  eager: boolean;
};

const items = site.menu;
const N = items.length;
const VISIBLE = 3.6; // items shown above and below the middle one

/** Keeps the wheel between the first item and the last. */
function within(at: number) {
  return Math.min(N - 1, Math.max(0, at));
}

export default function Menu({ open, onClose, toggleRef, year, ready, eager }: Props) {
  const pathname = usePathname();
  // The page being visited (or its section), or -1 when it isn't in the menu.
  const here = items.findIndex((item) => currentFor(item.href, pathname));
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // pos: the item in the middle, as a float so the wheel glides between items.
  const pos = useRef(Math.max(here, 0));
  const target = useRef(Math.max(here, 0));
  const [active, setActive] = useState(Math.max(here, 0));

  // Tablets and phones (991px and under) get a plain scrolling list, no
  // wheel and no Bible, as on the reference site.
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 991px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Set the Bible up quietly once the page has loaded, so opening the menu
  // does not stall while the model and its pages are prepared.
  // (Not during the loading screen: it waits until the site is showing.)
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (!ready) return;
    let idleId = 0;
    const timer = window.setTimeout(() => {
      if (window.requestIdleCallback) idleId = window.requestIdleCallback(() => setWarm(true), { timeout: 3000 });
      else setWarm(true);
    }, 1200);
    return () => {
      window.clearTimeout(timer);
      if (idleId) window.cancelIdleCallback(idleId);
    };
  }, [ready]);

  // ---------- draw the wheel ----------
  useEffect(() => {
    if (!open) return;
    if (compact) {
      // The list lays itself out; clear anything the wheel left behind.
      linkRefs.current.forEach((a) => a?.parentElement?.removeAttribute("style"));
      return;
    }
    // How much each step from the middle fades: less on the light menu.
    const fade = parseFloat(getComputedStyle(listRef.current!).getPropertyValue("--fade")) || 0.32;
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      pos.current += (target.current - pos.current) * 0.12;
      if (Math.abs(target.current - pos.current) < 0.0005) pos.current = target.current;
      const itemH = listRef.current?.firstElementChild?.getBoundingClientRect().height ?? 60;
      linkRefs.current.forEach((a, i) => {
        const li = a?.parentElement;
        if (!li) return;
        const d = i - pos.current;
        const far = Math.abs(d);
        li.style.transform = `translate3d(0, ${(d * itemH).toFixed(2)}px, 0)`;
        li.style.opacity = far > VISIBLE ? "0" : String(Math.max(0, 1 - Math.max(0, far - 1) * fade));
        li.style.visibility = far > VISIBLE + 0.5 ? "hidden" : "visible";
      });
      const mid = within(Math.round(pos.current));
      setActive((prev) => (prev === mid ? prev : mid));
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open, compact]);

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
        target.current = within(target.current + Math.sign(wheelAcc));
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
      // Past either end it only gives a little, then springs back.
      const at = dragStart - dy / itemH;
      target.current = within(at) + (at - within(at)) * 0.2;
    };
    const onUp = () => {
      if (dragY === null) return;
      dragY = null;
      target.current = within(Math.round(target.current));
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
      if (compact && (e.key === "ArrowDown" || e.key === "ArrowUp")) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        target.current = within(Math.round(target.current) + 1);
        linkRefs.current[target.current]?.focus({ preventScroll: true });
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        target.current = within(Math.round(target.current) - 1);
        linkRefs.current[target.current]?.focus({ preventScroll: true });
      }
      // Keep Tab inside the menu and the Close button.
      if (e.key === "Tab") {
        const els = [toggleRef.current, ...root.querySelectorAll<HTMLElement>("a[href]")].filter(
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

    // The list scrolls on its own on small screens; only the keys are ours.
    if (!compact) {
      root.addEventListener("wheel", onWheel, { passive: false });
      root.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      root.addEventListener("click", onClickCapture, true);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, toggleRef, compact]);

  // ---------- open: start on this page, lock the page, focus the middle item ----------
  useEffect(() => {
    document.body.classList.toggle("no-scroll", open);
    if (!open) return;
    const start = Math.max(here, 0);
    pos.current = target.current = start;
    const link = linkRefs.current[start];
    link?.focus({ preventScroll: true });
    // (The small-screen list scrolls; the wheel turns by itself.)
    if (window.matchMedia("(max-width: 991px)").matches)
      link?.scrollIntoView({ block: "center", behavior: "instant" });
    return () => document.body.classList.remove("no-scroll");
  }, [open, here]);

  // Tabbing onto an item turns the wheel to it.
  const onItemFocus = (i: number) => {
    if (!compact) target.current = i;
  };

  return (
    <div
      id="site-menu"
      data-theme="light"
      ref={rootRef}
      className={`${s.menu} ${open ? s.open : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      hidden={!open}
    >
      {/* A giant faint cross, cut off by the right edge. */}
      <div className={s.bgShape} aria-hidden="true">
        <svg viewBox="0 0 691 1100" height="100%" fill="none">
          <path
            d="M470 -108H640V300H1382V470H640V1208H470V470H150V300H470Z"
            fill="currentColor"
            fillOpacity="0.05"
          />
        </svg>
      </div>

      <div className={s.mark}>
        {!compact && (open || warm || eager) && <BibleScene turnRef={pos} active={open} />}
        <div className={s.markFade} />
      </div>

      <div className={s.content}>
        <nav className={s.wheel} aria-label="Main">
          <ul ref={listRef} className={s.list}>
            {items.map((item, i) => {
              const off = isOff(item.href);
              return (
                <li key={item.label} className={s.item}>
                  <a
                    ref={(el) => {
                      linkRefs.current[i] = el;
                    }}
                    href={off ? undefined : item.href}
                    role={off ? "link" : undefined}
                    aria-disabled={off || undefined}
                    className={`${s.link} ${off ? s.off : ""} ${i === (compact ? here : active) ? s.active : ""}`}
                    aria-current={currentFor(item.href, pathname)}
                    onFocus={() => onItemFocus(i)}
                    onClick={() => {
                      if (item.href === pathname) onClose();
                    }}
                    draggable={false}
                  >
                    {item.label}
                    {"tag" in item && !off && <span className={s.tag}>{item.tag}</span>}
                  </a>
                </li>
              );
            })}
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
              {site.socials.slice(0, 2).map((so) => (
                <a key={so.label} href={so.href} target="_blank" rel="noopener" className={s.contactLink}>
                  {so.label}
                </a>
              ))}
            </span>
          </div>
        </div>

        {/* Tablets and phones: the Join Online button (and, on phones,
            the ©) close the menu, as the header has no room for them. */}
        <div className={s.foot}>
          <a href={site.joinOnline} target="_blank" rel="noopener" className={`ink ${s.footBtn}`}>
            Join Online
          </a>
          <p className={s.footCopy}>
            © {year ?? ""} {site.name}.
          </p>
        </div>
      </div>
    </div>
  );
}
