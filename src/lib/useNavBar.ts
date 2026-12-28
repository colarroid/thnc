import { useEffect, useState } from "react";

const SLACK = 8; // pixels to scroll before a change of direction counts

/**
 * The top bar as the page scrolls. It slips away on the way down and comes
 * back on the way up; at the top of the page it always shows. That is told by
 * data-nav="away" on <html>, so bars that stick beneath it can move with it.
 * Returns whether the page has left its top, when the bar turns to glass.
 */
export function useNavBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    let turn = window.scrollY; // the furthest point in this direction
    const onScroll = () => {
      // Within the page, so a phone's bounce at either end isn't a turn.
      const end = root.scrollHeight - window.innerHeight;
      const y = Math.min(end, Math.max(0, window.scrollY));
      setScrolled(y > 24);
      if (y <= 24 || y < turn - SLACK) delete root.dataset.nav;
      else if (y > turn + SLACK) root.dataset.nav = "away";
      else return;
      turn = y;
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      delete root.dataset.nav;
    };
  }, []);

  return scrolled;
}
