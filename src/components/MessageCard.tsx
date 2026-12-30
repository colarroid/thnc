"use client";

import type { Minister } from "@/lib/ministers";
import s from "./MessageCard.module.css";

/** A card beside the people it speaks for: what each of them stands for, one
    at a time. It goes on to the next by itself, once the line under the name
    is full, but waits while it is `held` or the pointer is on it. */
export default function MessageCard({
  people,
  at,
  held,
  go,
}: {
  people: Minister[];
  at: number;
  held: boolean;
  go: (to: number) => void;
}) {
  return (
    <div className={s.card} data-held={held || undefined} data-reveal="">
      {/* All in one place, so the card keeps its size as they change. */}
      <div className={s.messages}>
        {people.map((person, i) => (
          <div key={person.name} data-on={i === at || undefined}>
            <h3 className={s.title}>{person.message!.title}</h3>
            <p className={s.from}>{person.message!.from}</p>
            <p className={s.text}>{person.message!.text}</p>
          </div>
        ))}
      </div>
      <div className={s.names} role="group" aria-label="Choose a pastor">
        {people.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === at}
            onClick={() => go(i)}
          >
            {name.split(" ")[0]}
            <i onAnimationEnd={() => go((at + 1) % people.length)} />
          </button>
        ))}
      </div>
    </div>
  );
}
