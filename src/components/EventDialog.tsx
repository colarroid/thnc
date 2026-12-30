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
import Modal from "./Modal";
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

  return (
    <Modal
      ref={dialogRef}
      title="event-title"
      className={s.modal}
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
            <p className={s.top}>
              <i />
              {departments[picked.department].name}
            </p>
            <h2 id="event-title">{picked.title}</h2>
            <dl>
              <div>
                <dt>When</dt>
                <dd>
                  {sayWhen(picked)}
                  {picked.until && ` to ${sayTime(picked.until)}`}
                </dd>
              </div>
              {picked.place && (
                <div>
                  <dt>Where</dt>
                  <dd>{picked.place}</dd>
                </div>
              )}
            </dl>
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
    </Modal>
  );
}
