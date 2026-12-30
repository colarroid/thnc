"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import s from "./Pillars.module.css";

/** The rows' behaviour: they rise in each time they are scrolled to; with a
    mouse, a "Read more" label trails the pointer over them and the whole row
    is the link; on phones, the row in the middle of the screen lights up. */
export default function PillarList({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = [...list.children] as HTMLElement[];
    const phone = window.matchMedia("(max-width: 767px)");

    list.dataset.ready = "";
    const seen = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          target.toggleAttribute("data-seen", isIntersecting);
      },
      { rootMargin: "-6% 0px -8% 0px" },
    );
    const middle = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          target.toggleAttribute("data-on", phone.matches && isIntersecting);
        list.toggleAttribute(
          "data-live",
          rows.some((row) => "on" in row.dataset),
        );
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    for (const row of rows) {
      seen.observe(row);
      middle.observe(row);
    }
    return () => {
      seen.disconnect();
      middle.disconnect();
      delete list.dataset.ready;
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    const label = labelRef.current;
    if (!list || !label) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const to = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let on = false;
    let raf = 0;
    let last = 0;

    const put = () => {
      label.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
    };
    // Closes most of the gap to the pointer every few hundredths of a second.
    const step = (now: number) => {
      const near = still.matches
        ? 1
        : 1 - Math.exp(-Math.min(now - last, 50) / 45);
      last = now;
      at.x += (to.x - at.x) * near;
      at.y += (to.y - at.y) * near;
      put();
      const gap = Math.abs(to.x - at.x) + Math.abs(to.y - at.y);
      raf = on || gap > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const show = (row: Element | null | undefined) => {
      if (row) {
        const style = getComputedStyle(row);
        for (const name of ["--label-fill", "--label-text"])
          label.style.setProperty(name, style.getPropertyValue(name));
        if (!on) {
          Object.assign(at, to);
          put();
        }
      }
      on = Boolean(row);
      label.toggleAttribute("data-on", on);
      list.toggleAttribute("data-pointing", on);
      if (!on) label.removeAttribute("data-press");
      if (on && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    const rowAt = (el: Element | null) =>
      el && list.contains(el) ? el.closest("li") : null;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return show(null);
      to.x = e.clientX;
      to.y = e.clientY;
      const row = rowAt(e.target as Element);
      if (row || on) show(row);
    };
    // Scrolling moves the rows under a pointer that is standing still.
    const scroll = () => {
      if (on) show(rowAt(document.elementFromPoint(to.x, to.y)));
    };
    const hide = () => show(null);
    const press = () => label.toggleAttribute("data-press", on);
    const release = () => label.removeAttribute("data-press");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);

  const follow = (e: MouseEvent) => {
    const el = e.target as Element;
    if (!el.closest("a")) el.closest("li")?.querySelector("a")?.click();
  };

  return (
    <>
      <ol ref={listRef} className={s.list} onClick={follow}>
        {children}
      </ol>
      <div ref={labelRef} className={s.label} aria-hidden="true">
        <span>Read more</span>
      </div>
    </>
  );
}
