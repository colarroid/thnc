"use client";

import { useLayoutEffect } from "react";

const TARGETS = "[data-reveal], [data-reveal-each] > *";
const STEP_MS = 50; // between neighbours that come up together
const LINE_MS = 90; // between the lines of a large text

const shown = new WeakSet<Element>();
let firstPage = true;

/**
 * Brings parts of a page in as they are scrolled to. Mark one with
 * data-reveal, or a list with data-reveal-each to bring in its children one
 * after another. The value picks the motion: "" (rises), "fade", "image"
 * (opens upwards), "grow" (from the left) or "lines" (line by line, for text
 * in Words). The motions are in globals.css.
 *
 * It sits in the footer, so it starts with the page it is on. Parts are only
 * ever hidden from here, so nothing is lost if this never runs.
 */
export default function Reveals() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const show: IntersectionObserverCallback = (entries, watch) => {
      const turns = new Map<Element | null, number>();
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const el = target as HTMLElement;
        const turn = turns.get(el.parentElement) ?? 0;
        turns.set(el.parentElement, turn + 1);
        watch.unobserve(el);
        shown.add(el);
        if (el.dataset.reveal === "lines") byLine(el);
        el.style.setProperty("--reveal-wait", `${turn * STEP_MS}ms`);
        el.dataset.revealing =
          el.dataset.reveal ?? el.parentElement?.dataset.revealEach ?? "";
        delete el.dataset.unseen;
      }
    };
    const watch = new IntersectionObserver(show);
    // Text waits until it is well up the screen, so its lines are seen to rise.
    const watchText = new IntersectionObserver(show, {
      rootMargin: "0px 0px -12% 0px",
    });

    // Measure them all before changing any. On the first page, what is on
    // screen has been seen already; later pages come in whole.
    const waiting = [...document.querySelectorAll<HTMLElement>(TARGETS)].filter(
      (el) => {
        const box = el.getClientRects()[0]; // none: on a page kept out of sight
        if (!box || shown.has(el)) return false;
        return !firstPage || box.top > window.innerHeight;
      },
    );
    for (const el of waiting) {
      el.dataset.unseen = "";
      (el.dataset.reveal === "lines" ? watchText : watch).observe(el);
    }
    const settled = window.setTimeout(() => (firstPage = false), 500);

    // Once in, an element goes back to its own styles.
    const done = (e: AnimationEvent) => {
      if (!e.animationName.startsWith("reveal-")) return;
      let el = e.target as HTMLElement;
      if ("word" in el.dataset) {
        if (el.nextElementSibling) return; // the last word ends last
        el = el.parentElement!;
      }
      delete el.dataset.revealing;
      el.style.removeProperty("--reveal-wait");
    };
    document.addEventListener("animationend", done);

    return () => {
      window.clearTimeout(settled);
      watch.disconnect();
      watchText.disconnect();
      document.removeEventListener("animationend", done);
      for (const el of waiting) delete el.dataset.unseen;
    };
  }, []);

  return null;
}

/** Has the words on each line wait for the line above. */
function byLine(text: HTMLElement) {
  const words = [...text.querySelectorAll<HTMLElement>("[data-word]")];
  const tops = words.map((word) => word.offsetTop);
  let line = 0;
  words.forEach((word, i) => {
    if (i > 0 && tops[i] > tops[i - 1]) line++;
    word.style.setProperty("--line-wait", `${line * LINE_MS}ms`);
  });
}
