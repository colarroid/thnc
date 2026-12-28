"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import s from "./Intro.module.css";

/**
 * The film after the introduction, and the round Watch / Pause button that
 * trails the pointer over it. Touch screens show the button in the middle
 * until the film plays. Without a `src` it is a black box: the button then
 * only changes its own word.
 */
export default function IntroFilm({
  src,
  poster,
}: {
  src?: string;
  poster?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);

  // Off the screen, it stops.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
    });
    seen.observe(v);
    return () => seen.disconnect();
  }, [src]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) setPlaying((on) => !on);
    else if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };

  const follow = (e: PointerEvent<HTMLButtonElement>) => {
    const label = labelRef.current;
    if (!label || e.pointerType !== "mouse") return;
    // The box is drawn smaller than its size until it has opened.
    const box = e.currentTarget.getBoundingClientRect();
    const scale = box.width / e.currentTarget.offsetWidth || 1;
    label.style.left = `${(e.clientX - box.left) / scale}px`;
    label.style.top = `${(e.clientY - box.top) / scale}px`;
  };

  return (
    <div className={s.film}>
      {src && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      <button
        type="button"
        className={s.watch}
        data-playing={playing || undefined}
        aria-label={playing ? "Pause the video" : "Watch the video"}
        onClick={toggle}
        onPointerEnter={follow}
        onPointerMove={follow}
      >
        <span ref={labelRef} aria-hidden="true">
          {playing ? "Pause" : "Watch"}
        </span>
      </button>
    </div>
  );
}
