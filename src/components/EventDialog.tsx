"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import {
  departments,
  sayTime,
  sayWhen,
  visitDays,
  type ChurchEvent,
} from "@/lib/events";
import AddToCalendar from "./AddToCalendar";
import { EventPicture } from "./EventCard";
import { Chevron } from "./heroButton";
import s from "./EventDialog.module.css";

/** One event, over the page, while there is one. */
export default function EventDialog({
  event: picked,
  events,
  day,
  onClose,
}: {
  event: ChurchEvent | null;
  events: ChurchEvent[];
  day: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    if (picked && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [picked]);

  // Only the soonest are on the visit form.
  const onForm =
    picked &&
    visitDays(events, Date.parse(`${day}T00:00:00+01:00`)).some(
      ({ date, label }) =>
        picked.start <= date &&
        date <= picked.end &&
        label.includes(picked.title),
    );

  // showModal keeps the keyboard inside, closes on Escape, and hands the focus
  // back. A click outside the card closes it too.
  return (
    <dialog
      ref={dialogRef}
      className={s.modal}
      aria-labelledby="event-title"
      onClick={(e) => e.target === e.currentTarget && close()}
      onClose={onClose}
    >
      {picked && (
        <div
          key={picked.id}
          className={s.card}
          style={
            {
              "--colour": departments[picked.department].colour,
            } as CSSProperties
          }
        >
          <EventPicture
            event={picked}
            named={false}
            sizes="(max-width: 767px) 90vw, 32vw"
          />
          <div className={s.details}>
            <div className={s.top}>
              <p>
                <i />
                {departments[picked.department].name}
              </p>
              <button type="button" onClick={close}>
                Close
              </button>
            </div>
            <h2 id="event-title">{picked.title}</h2>
            <p className={s.when}>
              {sayWhen(picked)}
              {picked.until && ` to ${sayTime(picked.until)}`}
            </p>
            {picked.place && <p>{picked.place}</p>}
            {picked.note && <p>{picked.note}</p>}
            {picked.leaders && <p>For leaders and workers.</p>}
            {picked.tentative && !picked.note && (
              <p>This date is still to be confirmed.</p>
            )}
            {picked.end >= day && (
              <p className={s.actions}>
                {picked.link && (
                  <a
                    className={`ink ${s.button}`}
                    href={picked.link}
                    target="_blank"
                    rel="noopener"
                  >
                    Join online <Chevron />
                  </a>
                )}
                {onForm && (
                  <Link
                    className={`ink ${s.button}`}
                    href="/plan-your-visit#coming"
                  >
                    Say you’re coming <Chevron />
                  </Link>
                )}
                <AddToCalendar
                  event={picked}
                  className={`${s.button} ${s.outline}`}
                  whichClass={s.which}
                />
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
