// Gliding page scroll, as on the reference site: each turn of the wheel eases
// the page to its new place over 1.8 seconds, so everything tied to scrolling
// (the title's letters, the film) moves smoothly instead of in steps.
// Touch, the scroll bar and the keyboard keep the browser's own scrolling.

const DURATION = 1800;
const ease = (t: number) => Math.min(1, 1.001 - 2 ** (-10 * t));

export type Glide = { to: (y: number) => void; stop: () => void };

/** Starts gliding; `held` pauses it (while the menu is open, say). */
export function startGlide(held: () => boolean): Glide {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return { to: (y) => window.scrollTo(0, y), stop: () => {} };

  let raf = 0;
  let from = 0;
  let target = 0;
  let began = 0;

  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - began) / DURATION));
    window.scrollTo({
      top: from + (target - from) * ease(t),
      behavior: "instant",
    });
    raf = t < 1 ? requestAnimationFrame(step) : 0;
  };
  const to = (y: number) => {
    const end = document.documentElement.scrollHeight - window.innerHeight;
    target = Math.min(end, Math.max(0, y));
    from = window.scrollY;
    began = performance.now();
    if (!raf) raf = requestAnimationFrame(step);
  };

  const onWheel = (e: WheelEvent) => {
    // Leave zooming, sideways swipes and the menu's own wheel alone.
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || held()) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const unit =
      e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
    to((raf ? target : window.scrollY) + e.deltaY * unit);
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  // Any other way of moving takes over at once.
  const others = ["pointerdown", "touchstart", "keydown"] as const;
  others.forEach((n) => window.addEventListener(n, halt, { passive: true }));
  return {
    to,
    stop: () => {
      halt();
      window.removeEventListener("wheel", onWheel);
      others.forEach((n) => window.removeEventListener(n, halt));
    },
  };
}
