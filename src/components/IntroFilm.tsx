"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import s from "./Intro.module.css";

/**
 * The film after the introduction, and the round Watch / Pause button that
 * trails the pointer over it. Touch screens show the button in the middle
 * until the film plays. Without a `src` it is only the `poster`: the
 * label still trails a mouse, for show, but there is nothing to press.
 */
export default function IntroFilm({
  src,
  poster,
  alt = "",
}: {
  src?: string;
  poster: string;
  alt?: string;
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
    if (!v) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };

  const follow = (e: PointerEvent<HTMLElement>) => {
    const label = labelRef.current;
    if (!label || e.pointerType !== "mouse") return;
    // The box is drawn smaller than its size until it has opened.
    const box = e.currentTarget.getBoundingClientRect();
    const scale = box.width / e.currentTarget.offsetWidth || 1;
    label.style.left = `${(e.clientX - box.left) / scale}px`;
    label.style.top = `${(e.clientY - box.top) / scale}px`;
  };

  if (!src) {
    return (
      <div className={s.film}>
        <Image src={poster} alt={alt} fill sizes="100vw" />
        <div
          className={s.watch}
          data-still=""
          aria-hidden="true"
          onPointerEnter={follow}
          onPointerMove={follow}
        >
          <span ref={labelRef}>Watch</span>
        </div>
      </div>
    );
  }

  return (
    <div className={s.film}>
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
