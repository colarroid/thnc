"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Teams.module.css";

/** The bar that jumps between a page's parts (teams, on Leadership). It
    sticks under the header, and marks the part being read. */
export default function TeamNav({
  label = "Teams",
  teams,
}: {
  label?: string;
  teams: { id: string; name: string }[];
}) {
  const [current, setCurrent] = useState(teams[0].id);
  const barRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line =
        (barRef.current?.getBoundingClientRect().bottom ?? 0) +
        window.innerHeight * 0.25;
      let id = teams[0].id;
      for (const team of teams) {
        const el = document.getElementById(team.id);
        if (el && el.getBoundingClientRect().top <= line) id = team.id;
      }
      // The last team may be too short to ever reach the line.
      const { scrollHeight } = document.documentElement;
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= scrollHeight - 2
      )
        id = teams[teams.length - 1].id;
      setCurrent(id);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(read);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [teams]);

  // Phones: the row of teams is wider than the screen, so keep the current
  // one in sight.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && link)
      list.scrollTo({
        left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      });
  }, [current]);

  return (
    <nav ref={barRef} className={s.bar} aria-label={label}>
      <span className={s.barLabel} aria-hidden="true">
        {label}
      </span>
      <ul ref={listRef} className={s.barList}>
        {teams.map((team) => (
          <li key={team.id}>
            <a
              href={`#${team.id}`}
              className={s.barLink}
              aria-current={team.id === current ? "true" : undefined}
            >
              {team.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
