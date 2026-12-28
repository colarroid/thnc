"use client";

import { useRef } from "react";
import Image from "next/image";
import HarvestMark from "./HarvestMark";
import s from "./HarvestArt.module.css";

const ART = {
  // Wide screens: the scenery carried out to both sides, filling the hero.
  wide: {
    src: "/images/promise/field-wide.jpg",
    width: 4702,
    height: 1991,
    sizes: "(max-width: 991px) 1px, 240vh",
  },
  // Tablets and phones: the flyer as drawn.
  tall: {
    src: "/images/promise/field-tall.jpg",
    width: 1600,
    height: 2030,
    sizes: "(max-width: 991px) 100vw, 1px",
  },
};

/**
 * The year's artwork, its lettering and sickle laid over the picture exactly
 * where the flyer has them, coming in once the picture shows.
 */
export default function HarvestArt({ shape }: { shape: keyof typeof ART }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className={s[shape]} aria-hidden="true">
      <div ref={ref} className={s.art}>
        <Image
          {...ART[shape]}
          alt=""
          loading="eager"
          onLoad={() =>
            window.setTimeout(() => {
              if (ref.current) ref.current.dataset.grown = "";
            }, 500)
          }
        />
        <div className={s.mark}>
          <HarvestMark />
        </div>
      </div>
    </div>
  );
}
