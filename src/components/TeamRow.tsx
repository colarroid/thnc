"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { bioPath, type Team } from "@/lib/ministers";
import MessageCard from "./MessageCard";
import RowArrows from "./RowArrows";
import s from "./Teams.module.css";

/** One team: its name, and its people in a row that slides sideways; beside
    them, a card with what they stand for, if they have one. */
export default function TeamRow({ team }: { team: Team }) {
  const rowRef = useRef<HTMLUListElement>(null);
  const speakers = team.members.filter((m) => m.message);
  // Whose message the card shows, and whether the pointer keeps it there.
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const show = (i: number) => {
    if (i < 0) return;
    setAt(i);
    setHeld(true);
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
        <RowArrows rowRef={rowRef} what={`people in ${team.name}`} />
      </div>
      <div className={speakers.length ? s.beside : undefined}>
        <ul
          ref={rowRef}
          className={s.row}
          tabIndex={0}
          aria-labelledby={titleId}
        >
          {team.members.map((m) => (
            <li
              key={m.name}
              className={s.person}
              onMouseEnter={() => show(speakers.indexOf(m))}
              onMouseLeave={() => setHeld(false)}
              onFocus={() => show(speakers.indexOf(m))}
              onBlur={() => setHeld(false)}
            >
              <div className={s.photo} data-reveal="image">
                <Image
                  src={m.photo}
                  alt={`Portrait of ${m.name}`}
                  fill
                  sizes="(max-width: 767px) 72vw, (max-width: 991px) 48vw, 22vw"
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
        {speakers.length > 0 && (
          <MessageCard people={speakers} at={at} held={held} go={setAt} />
        )}
      </div>
    </section>
  );
}
