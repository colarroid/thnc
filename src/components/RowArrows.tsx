"use client";

import { useEffect, useState, type RefObject } from "react";
import s from "./Teams.module.css";

/** Back and forward for a row that slides sideways; nothing while all of it
    fits. `what` names its items: "sermons". */
export default function RowArrows({
  rowRef,
  what,
}: {
  rowRef: RefObject<HTMLElement | null>;
  what: string;
}) {
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const read = () =>
      setEdge({
        start: row.scrollLeft <= 2,
        end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 2,
      });
    const size = new ResizeObserver(read);
    size.observe(row);
    row.addEventListener("scroll", read, { passive: true });
    return () => {
      size.disconnect();
      row.removeEventListener("scroll", read);
    };
  }, [rowRef]);

  const slide = (by: 1 | -1) => {
    const row = rowRef.current;
    if (row) row.scrollBy({ left: by * row.clientWidth * 0.8 });
  };

  if (edge.start && edge.end) return null;
  return (
    <div className={s.arrows}>
      <Arrow
        label={`Previous ${what}`}
        off={edge.start}
        onClick={() => slide(-1)}
        d="M10 3 5 8l5 5"
      />
      <Arrow
        label={`More ${what}`}
        off={edge.end}
        onClick={() => slide(1)}
        d="m6 3 5 5-5 5"
      />
    </div>
  );
}

function Arrow({
  label,
  off,
  onClick,
  d,
}: {
  label: string;
  off: boolean;
  onClick: () => void;
  d: string;
}) {
  // aria-disabled, not disabled, so focus stays put at the end of the row.
  return (
    <button
      type="button"
      className={s.arrow}
      aria-label={label}
      aria-disabled={off}
      onClick={onClick}
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path d={d} strokeWidth="1.4" />
      </svg>
    </button>
  );
}
