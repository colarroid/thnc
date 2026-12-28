"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bioPath, type Team } from "@/lib/ministers";
import s from "./Teams.module.css";

/** One team: its name, and its people in a row that slides sideways. */
export default function TeamRow({ team }: { team: Team }) {
  const rowRef = useRef<HTMLUListElement>(null);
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
  }, []);

  const slide = (by: 1 | -1) => {
    const row = rowRef.current;
    if (row) row.scrollBy({ left: by * row.clientWidth * 0.8 });
  };

  const titleId = `${team.id}-title`;
  return (
    <section id={team.id} className={s.team} aria-labelledby={titleId}>
      <div className={s.head} data-reveal="">
        <svg
          className={s.turn}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="M2 2v7h11M9.5 5.5 13 9l-3.5 3.5" strokeWidth="1.4" />
        </svg>
        <h2 id={titleId} className={s.name}>
          {team.name}
        </h2>
        {!(edge.start && edge.end) && (
          <div className={s.arrows}>
            <Arrow
              label={`Previous people in ${team.name}`}
              off={edge.start}
              onClick={() => slide(-1)}
              d="M10 3 5 8l5 5"
            />
            <Arrow
              label={`More people in ${team.name}`}
              off={edge.end}
              onClick={() => slide(1)}
              d="m6 3 5 5-5 5"
            />
          </div>
        )}
      </div>
      <ul ref={rowRef} className={s.row} tabIndex={0} aria-labelledby={titleId}>
        {team.members.map((m) => (
          <li key={m.name} className={s.person}>
            <div className={s.photo} data-reveal="image">
              <Image
                src={m.photo}
                alt={`Portrait of ${m.name}`}
                fill
                sizes="(max-width: 767px) 72vw, (max-width: 991px) 40vw, 22vw"
                draggable={false}
              />
            </div>
            <h3 className={s.personName} data-reveal="fade">
              {m.name}
            </h3>
            <p className={s.role} data-reveal="fade">
              {m.role}
            </p>
            {m.slug && (
              <Link
                href={bioPath(m)!}
                className={s.bio}
                data-reveal="fade"
                aria-label={`Read bio of ${m.name}`}
                draggable={false}
              >
                Read bio
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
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
