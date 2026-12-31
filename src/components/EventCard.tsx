import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  departments,
  MONTHS,
  sayDay,
  sayTime,
  type ChurchEvent,
} from "@/lib/events";
import s from "./EventCard.module.css";

/** An event's picture. Without one of its own: its department's colour,
    softly lit, with the date on it. */
export function EventPicture({
  event,
  named = true,
  sizes = "(max-width: 767px) 46vw, (max-width: 991px) 45vw, 21vw",
}: {
  event: ChurchEvent;
  /** Say whose it is, unless a flyer does. */
  named?: boolean;
  sizes?: string;
}) {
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

  // The tag, the same on every event: "Sat" over "2 Jan" or, for several
  // days, "Jan" over "1 – 3". The time is under the title.
  const [month, lastMonth] = months.map((name) => name.slice(0, 3));
  const tag =
    event.start === event.end
      ? [sayDay(event.start).slice(0, 3), `${first} ${month}`]
      : [
          month === lastMonth ? month : `${month} – ${lastMonth}`,
          `${first} – ${last}`,
        ];

  return (
    <div
      className={s.picture}
      style={{ "--colour": colour } as CSSProperties}
      data-reveal="image"
    >
      <div className={s.cut}>
        <div className={s.art}>
          {event.image ? (
            <Image src={event.image} alt="" fill sizes={sizes} />
          ) : (
            <p className={s.date} aria-hidden="true">
              <span>{days[0]}</span> {days[1]}
            </p>
          )}
        </div>
        <p className={s.tag}>
          <span>{tag[0]}</span> {tag[1]}
        </p>
        {named && !event.image && <span className={s.department}>{name}</span>}
      </div>
    </div>
  );
}

/** Events side by side, each opening on the Events page. */
export default function EventCards({
  events,
  onPick,
}: {
  events: ChurchEvent[];
  /** Opens it right there instead. */
  onPick?: (event: ChurchEvent) => void;
}) {
  return (
    <ul className={s.cards}>
      {events.map((event) => (
        <li key={event.id} className={s.card}>
          <EventPicture event={event} />
          <h3>
            <Link
              href={`/events#${event.id}`}
              onClick={
                onPick &&
                ((e) => {
                  // Not when it is for a new tab.
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                  e.preventDefault();
                  onPick(event);
                })
              }
            >
              {event.title}
            </Link>
          </h3>
          {(event.from || event.tentative) && (
            <p>
              {[
                event.from && sayTime(event.from),
                event.tentative && "To be confirmed",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
