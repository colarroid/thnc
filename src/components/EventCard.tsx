import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  departments,
  MONTHS,
  sayDay,
  sayTime,
  sayWhen,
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

  // The tag: the day over the time. Without a time, a flyer has the date
  // there (several days: the month over them, to keep it narrow); a colour
  // card says that itself.
  const [from, to] = [event.start, event.end].map((day) =>
    sayDay(day).slice(0, 3),
  );
  const [month, lastMonth] = months.map((name) => name.slice(0, 3));
  let day = from === to ? from : `${from} – ${to}`;
  let time = "";
  if (event.from) time = sayTime(event.from).replace(/(?=[AP]M)/, " ");
  else if (event.image && from === to) time = `${first} ${month}`;
  else if (event.image) {
    day = month === lastMonth ? month : `${month} – ${lastMonth}`;
    time = `${first} – ${last}`;
  }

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
        {/* The line under the picture says it in full. */}
        <p className={s.tag} aria-hidden="true">
          {time && <span>{day}</span>} {time || day}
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
          <p>
            {sayWhen(event)}
            {event.tentative && " (to be confirmed)"}
          </p>
        </li>
      ))}
    </ul>
  );
}
