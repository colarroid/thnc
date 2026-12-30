import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { departments, MONTHS, sayWhen, type ChurchEvent } from "@/lib/events";
import s from "./EventCard.module.css";

/** An event's picture. Without one of its own: its department's colour,
    softly lit, with the date on it. */
export function EventPicture({ event }: { event: ChurchEvent }) {
  const { name, colour } = departments[event.department];
  const [first, last] = [event.start, event.end].map((day) =>
    Number(day.slice(8)),
  );
  const months = [event.start, event.end].map(
    (day) => MONTHS[Number(day.slice(5, 7)) - 1],
  );
  const days =
    event.start === event.end
      ? [`${first}`, months[0]]
      : months[0] === months[1]
        ? [`${first} – ${last}`, months[0]]
        : [
            `${first} ${months[0].slice(0, 3)} –`,
            `${last} ${months[1].slice(0, 3)}`,
          ];

  return (
    <div
      className={s.picture}
      style={{ "--colour": colour } as CSSProperties}
      data-reveal="image"
    >
      {event.image ? (
        <Image
          src={event.image}
          alt=""
          fill
          sizes="(max-width: 767px) 46vw, (max-width: 991px) 45vw, 24vw"
        />
      ) : (
        <p className={s.date} aria-hidden="true">
          <span>{days[0]}</span> {days[1]}
        </p>
      )}
      {/* A flyer says whose it is. */}
      {!event.image && <span className={s.department}>{name}</span>}
    </div>
  );
}

/** Events side by side, each opening on the full calendar. */
export default function EventCards({ events }: { events: ChurchEvent[] }) {
  return (
    <ul className={s.cards}>
      {events.map((event) => (
        <li key={event.id} className={s.card}>
          <EventPicture event={event} />
          <h3>
            <Link href={`/events/calendar#${event.id}`}>{event.title}</Link>
          </h3>
          <p>
            {sayWhen(event)}
            {event.tentative && " (to be confirmed)"}
          </p>
        </li>
      ))}
    </ul>
  );
}
