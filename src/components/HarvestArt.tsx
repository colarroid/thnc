"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import HarvestMark, { REGROW_MS, regrow } from "./HarvestMark";
import s from "./HarvestArt.module.css";

const ART = {
  // Wide screens: the scenery carried out to both sides, filling the hero.
  wide: {
    src: "/images/promise/field-wide.webp",
    width: 2880,
    height: 1219,
    sizes: "(max-width: 991px) 1px, 240vh",
  },
  // Tablets and phones: the flyer as drawn.
  tall: {
    src: "/images/promise/field-tall.webp",
    width: 1200,
    height: 1523,
    sizes: "(max-width: 991px) 100vw, 1px",
  },
};

/**
 * The year's artwork, its lettering and sickle laid over the picture exactly
 * where the flyer has them, coming in once the picture shows and then again
 * every few seconds while they are on the screen.
 */
export default function HarvestArt({ shape }: { shape: keyof typeof ART }) {
  const ref = useRef<HTMLDivElement>(null);
  const [grown, setGrown] = useState(false);

  useEffect(() => {
    const art = ref.current;
    if (!art || !grown) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    // (Of the two shapes, the one not in use is never on the screen.)
    const watch = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (!e.isIntersecting) return;
      timer = window.setInterval(() => {
        // Not under the open request or menu, or in a tab left behind.
        const covered =
          document.querySelector("dialog[open]") ||
          document.body.classList.contains("no-scroll");
        if (!document.hidden && !covered) regrow(art);
      }, REGROW_MS);
    });
    watch.observe(art.querySelector("svg")!);
    return () => {
      clearInterval(timer);
      watch.disconnect();
    };
  }, [grown]);

  return (
    <div className={s[shape]} aria-hidden="true">
      <div ref={ref} className={s.art} data-grown={grown ? "" : undefined}>
        <Image
          {...ART[shape]}
          alt=""
          loading="eager"
          onLoad={() => window.setTimeout(() => setGrown(true), 500)}
        />
        <div className={s.mark}>
          <HarvestMark />
        </div>
      </div>
    </div>
  );
}
