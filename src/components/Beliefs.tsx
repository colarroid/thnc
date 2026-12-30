"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Words from "./Words";
import s from "./Beliefs.module.css";

// A picture for each belief, in their order. `at` keeps the people in sight.
const pictures = [
  { image: "beliefs/conversation", at: "12% 80%" },
  { image: "beliefs/jesus-christ", at: "40% 16%" },
  { image: "beliefs/the-bible", at: "40% 14%" },
  { image: "beliefs/the-resurrection", at: "50% 14%" },
  { image: "beliefs/sanctification", at: "30% 18%" },
  { image: "beliefs/baptism", at: "46% 50%" },
  { image: "beliefs/gifts-of-the-spirit", at: "50% 50%" },
  { image: "beliefs/preaching", at: "48% 50%" },
];

/** Long enough to read it: the longest takes about three times the shortest. */
const seconds = (text: string) => 2.5 + text.split(" ").length * 0.25;

/** The beliefs beside a picture. They open one after another by themselves, a
    line filling under the open one; a click goes straight to any of them. */
export default function Beliefs({
  label,
  title,
  items,
}: {
  label: string;
  title: string;
  items: { title: string; text: string; verse: string }[];
}) {
  const [at, setAt] = useState(0);
  // Later pictures are only fetched once their turn is near.
  const [fetched, setFetched] = useState([0]);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);

  const next = (at + 1) % items.length;
  const go = (to: number) => {
    setAt(to);
    setFetched((had) => [...had, to, (to + 1) % items.length]);
  };

  // They only play while the list is on the screen.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const watch = new IntersectionObserver(
      ([e]) => {
        setSeen(e.isIntersecting);
        if (e.isIntersecting) setFetched((had) => [...had, 1]);
      },
      { threshold: 0.3 },
    );
    watch.observe(list);

    // Room for the longest, so what is below never moves as they change.
    const texts = [...list.querySelectorAll<HTMLElement>("[data-text]")];
    const names = [...list.querySelectorAll<HTMLElement>("h3")];
    const tall = (els: HTMLElement[]) => els.map((el) => el.offsetHeight);
    const size = new ResizeObserver(() => {
      // Each row has a line under it, a pixel high.
      const rows = tall(names).reduce((sum, h) => sum + h + 1, 1);
      list.style.minHeight = `${rows + Math.max(...tall(texts))}px`;
    });
    size.observe(list.parentElement!);
    return () => {
      watch.disconnect();
      size.disconnect();
    };
  }, []);

  return (
    <div className={s.beliefs}>
      <div className={s.pictures} data-reveal="image" aria-hidden="true">
        {pictures.map(({ image, at: focus }, i) => (
          <div key={i} data-on={i === at || undefined}>
            {fetched.includes(i) && (
              <Image
                src={`/images/${image}.webp`}
                alt=""
                fill
                quality={90}
                sizes="(max-width: 767px) 130vw, 90vw"
                style={{ objectPosition: focus }}
              />
            )}
          </div>
        ))}
      </div>

      <div>
        <div className={s.head}>
          <p className={s.label} data-reveal="">
            {label}
          </p>
          <button
            type="button"
            className={s.pause}
            aria-label={paused ? "Play the beliefs" : "Pause the beliefs"}
            onClick={() => setPaused(!paused)}
          >
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path
                d={
                  paused
                    ? "M4 2.5v11l9-5.5Z"
                    : "M4 3h2.8v10H4zM9.2 3H12v10H9.2z"
                }
              />
            </svg>
          </button>
        </div>
        <h2 id="beliefs-title" className={s.title} data-reveal="lines">
          <Words>{title}</Words>
        </h2>
        <ul
          ref={listRef}
          className={s.list}
          data-run={(seen && !paused) || undefined}
          data-reveal-each=""
        >
          {items.map(({ title, text, verse }, i) => (
            <li key={title} data-open={i === at || undefined}>
              <h3>
                <button
                  type="button"
                  aria-expanded={i === at}
                  aria-controls={`belief-${i}`}
                  onClick={() => go(i)}
                >
                  {title}
                </button>
              </h3>
              <div id={`belief-${i}`} className={s.fold}>
                <div>
                  <div data-text="" className={s.text}>
                    <p>{text}</p>
                    <p className={s.verse}>{verse}</p>
                  </div>
                </div>
              </div>
              <i
                className={s.line}
                style={{ "--for": `${seconds(text)}s` } as CSSProperties}
                onAnimationEnd={() => go(next)}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
