"use client";

import { useState } from "react";
import Link from "next/link";
import { bioPath, type Minister } from "@/lib/ministers";
import { Chevron } from "./heroButton";
import s from "./MessageCard.module.css";

/** A card beside the people it speaks for: what each of them stands for, one
    at a time, with their names to switch between them. */
export default function MessageCard({ people }: { people: Minister[] }) {
  const [at, setAt] = useState(0);
  return (
    <div className={s.card} data-reveal="">
      {/* All in one place, so the card keeps its size as they change. */}
      <div className={s.messages}>
        {people.map((person, i) => (
          <div key={person.name} data-on={i === at || undefined}>
            <h3 className={s.title}>{person.message!.title}</h3>
            <p className={s.from}>{person.message!.from}</p>
            <p className={s.text}>{person.message!.text}</p>
            <Link href={bioPath(person) ?? "/leadership"} className={s.more}>
              Read {person.name.split(" ")[0]}’s bio <Chevron />
            </Link>
          </div>
        ))}
      </div>
      <div className={s.names} role="group" aria-label="Choose a pastor">
        {people.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === at}
            onClick={() => setAt(i)}
          >
            {name.split(" ")[0]}
          </button>
        ))}
      </div>
    </div>
  );
}
