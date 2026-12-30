"use client";

import { useRef, useState } from "react";
import { Chevron } from "./heroButton";
import s from "./Values.module.css";

type Value = { title: string; text: string; verse: string };

/** The core values in groups. One group is open at a time, its values on
    cards that slide sideways where they do not all fit. */
export default function Values({
  groups,
}: {
  groups: { name: string; values: Value[] }[];
}) {
  const [at, setAt] = useState(0);
  return (
    <ul className={s.groups} data-reveal-each="">
      {groups.map(({ name, values }, i) => (
        <li key={name} data-open={i === at || undefined}>
          <h3>
            <button
              type="button"
              aria-expanded={i === at}
              aria-controls={`values-${i}`}
              onClick={() => setAt(i)}
            >
              {name} <Chevron />
            </button>
          </h3>
          <div id={`values-${i}`} className={s.fold}>
            <div>
              <Cards name={name} values={values} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Cards({ name, values }: { name: string; values: Value[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [end, setEnd] = useState<"start" | "end" | null>("start");

  const slide = (by: 1 | -1) => {
    const list = ref.current!;
    const [a, b] = list.children as unknown as HTMLElement[];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({
      left: by * (b.offsetLeft - a.offsetLeft),
      behavior: calm ? "instant" : "smooth",
    });
  };

  return (
    <>
      <ul
        ref={ref}
        className={s.cards}
        tabIndex={0}
        aria-label={name}
        onScroll={({ currentTarget: el }) =>
          setEnd(
            el.scrollLeft < 4
              ? "start"
              : el.scrollLeft > el.scrollWidth - el.clientWidth - 4
                ? "end"
                : null,
          )
        }
      >
        {values.map(({ title, text, verse }) => (
          <li key={title}>
            <h4>{title}</h4>
            <p>{text}</p>
            <p className={s.verse}>{verse}</p>
          </li>
        ))}
      </ul>
      <div className={s.arrows}>
        <button
          type="button"
          aria-label="Previous values"
          disabled={end === "start"}
          onClick={() => slide(-1)}
        >
          <Chevron />
        </button>
        <button
          type="button"
          aria-label="More values"
          disabled={end === "end"}
          onClick={() => slide(1)}
        >
          <Chevron />
        </button>
      </div>
    </>
  );
}
