"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import {
  addDays,
  departments,
  MONTHS,
  sayDay,
  sayTime,
  sayWhen,
  visitDays,
  weekday,
  type ChurchEvent,
  type Department,
} from "@/lib/events";
import { Chevron } from "./heroButton";
import s from "./Calendar.module.css";

const colour = (e: ChurchEvent) =>
  ({ "--colour": departments[e.department].colour }) as CSSProperties;
/** "2027-01" and `n` months on. */
const step = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n)).toISOString().slice(0, 7);
};
const sayMonth = (month: string) => MONTHS[Number(month.slice(5)) - 1];

/** A week's events in as few rows as they fit: the longest first, each in the
    highest row that is free on its days. */
function layOut(events: ChurchEvent[], sunday: string) {
  const saturday = addDays(sunday, 6);
  const rows: boolean[][] = [];
  return events
    .filter((e) => e.start <= saturday && e.end >= sunday)
    .map((event) => ({
      event,
      from: event.start < sunday ? 0 : weekday(event.start),
      to: event.end > saturday ? 6 : weekday(event.end),
    }))
    .sort((a, b) => b.to - b.from - (a.to - a.from) || a.from - b.from)
    .map((bar) => {
      const days = Array.from(
        { length: bar.to - bar.from + 1 },
        (_, i) => bar.from + i,
      );
      let row = rows.findIndex((taken) => days.every((d) => !taken[d]));
      if (row < 0) row = rows.push([]) - 1;
      for (const d of days) rows[row][d] = true;
      return { ...bar, row };
    });
}

/** The whole calendar, a month at a time: as a grid, or a list (always a list
    on phones). An address ending in an event's id opens on it. */
export default function Calendar({
  events,
  day,
}: {
  events: ChurchEvent[];
  /** Today, to open on. */
  day: string;
}) {
  const [month, setMonth] = useState(day.slice(0, 7));
  const [view, setView] = useState<"month" | "list">("month");
  const [only, setOnly] = useState<Department | null>(null);
  const [picked, setPicked] = useState<ChurchEvent | null>(null);
  const [onForm, setOnForm] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const monthsRef = useRef<HTMLUListElement>(null);

  // From this month, or the first with anything on, to the last.
  const now = day.slice(0, 7);
  const last = events.reduce(
    (m, e) => (e.end.slice(0, 7) > m ? e.end.slice(0, 7) : m),
    now,
  );
  const first = events.reduce(
    (m, e) => (e.start.slice(0, 7) < m ? e.start.slice(0, 7) : m),
    now,
  );
  const months = [first];
  while (months[months.length - 1] < last)
    months.push(step(months[months.length - 1], 1));

  const show = useCallback(
    (event: ChurchEvent) => {
      setPicked(event);
      // Only the soonest are on the visit form.
      setOnForm(
        visitDays(events, Date.now()).some(
          ({ date, label }) =>
            event.start <= date &&
            date <= event.end &&
            label.includes(event.title),
        ),
      );
      dialogRef.current?.showModal();
    },
    [events],
  );

  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const event = events.find((e) => e.id === id);
      if (!event) return;
      setMonth(event.start.slice(0, 7));
      show(event);
    };
    const raf = requestAnimationFrame(read);
    window.addEventListener("hashchange", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", read);
    };
  }, [events, show]);

  // The row of months can be wider than the screen: keep this one in sight.
  useEffect(() => {
    const list = monthsRef.current;
    const at = list?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (list && at)
      list.scrollTo({
        left: at.offsetLeft - (list.clientWidth - at.offsetWidth) / 2,
      });
  }, [month]);

  const inUse = (Object.keys(departments) as Department[]).filter((d) =>
    events.some((e) => e.department === d),
  );
  const shown = events.filter((e) => !only || e.department === only);
  const monthEnd = addDays(`${step(month, 1)}-01`, -1);
  const inMonth = shown.filter(
    (e) => e.start <= monthEnd && e.end >= `${month}-01`,
  );

  const weeks: string[] = [];
  for (
    let d = addDays(`${month}-01`, -weekday(`${month}-01`));
    d <= monthEnd;
    d = addDays(d, 7)
  )
    weeks.push(d);

  // The list: runs of days under the day they start, or the 1st if earlier.
  const days = new Map<string, ChurchEvent[]>();
  for (const e of [...inMonth].sort((a, b) => a.start.localeCompare(b.start))) {
    const on = e.start < `${month}-01` ? `${month}-01` : e.start;
    days.set(on, [...(days.get(on) ?? []), e]);
  }

  const close = () => dialogRef.current?.close();

  return (
    <section className={s.calendar} aria-labelledby="calendar-title">
      <p className={s.back}>
        <Link href="/events">Events</Link>
      </p>
      <div className={s.head}>
        <h1 id="calendar-title" className={s.title} aria-live="polite">
          {sayMonth(month)} <span>{month.slice(0, 4)}</span>
        </h1>
        <div className={s.steps}>
          <button
            type="button"
            aria-label="Previous month"
            disabled={month <= first}
            onClick={() => setMonth(step(month, -1))}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M10 3 5 8l5 5" strokeWidth="1.4" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next month"
            disabled={month >= last}
            onClick={() => setMonth(step(month, 1))}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="m6 3 5 5-5 5" strokeWidth="1.4" />
            </svg>
          </button>
        </div>
      </div>

      <ul ref={monthsRef} className={s.months} aria-label="Months">
        {months.map((m, i) => (
          <li key={m}>
            <button
              type="button"
              aria-pressed={m === month}
              aria-label={`${sayMonth(m)} ${m.slice(0, 4)}`}
              onClick={() => setMonth(m)}
            >
              {sayMonth(m).slice(0, 3)}
              {(i === 0 || m.endsWith("-01")) && (
                <small> {m.slice(0, 4)}</small>
              )}
            </button>
          </li>
        ))}
      </ul>

      <div className={s.tools}>
        <ul className={s.filter} aria-label="Show">
          <li>
            <button
              type="button"
              aria-pressed={!only}
              onClick={() => setOnly(null)}
            >
              Everything
            </button>
          </li>
          {inUse.map((d) => (
            <li key={d}>
              <button
                type="button"
                aria-pressed={only === d}
                style={{ "--colour": departments[d].colour } as CSSProperties}
                onClick={() => setOnly(only === d ? null : d)}
              >
                <i />
                {departments[d].name}
              </button>
            </li>
          ))}
        </ul>
        <div className={s.views}>
          {(["month", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v === "month" ? "Month" : "List"}
            </button>
          ))}
        </div>
      </div>

      <div className={s.grid} data-off={view === "list" || undefined}>
        <div className={s.weekdays} aria-hidden="true">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        {weeks.map((sunday) => {
          const bars = layOut(shown, sunday);
          return (
            <div key={sunday} className={s.week}>
              {Array.from({ length: 7 }, (_, i) => {
                const date = addDays(sunday, i);
                return (
                  <span
                    key={date}
                    className={s.day}
                    style={{ gridColumn: `${i + 1} / ${i + 2}` }}
                    data-out={!date.startsWith(month) || undefined}
                    data-today={date === day || undefined}
                    aria-hidden="true"
                  >
                    <b>{Number(date.slice(8))}</b>
                  </span>
                );
              })}
              {bars.map(({ event, from, to, row }) => (
                <button
                  key={event.id}
                  type="button"
                  className={s.bar}
                  style={{
                    ...colour(event),
                    gridColumn: `${from + 1} / ${to + 2}`,
                    gridRow: row + 2,
                  }}
                  data-out={
                    !addDays(sunday, from).startsWith(month) &&
                    !addDays(sunday, to).startsWith(month)
                      ? ""
                      : undefined
                  }
                  aria-label={`${event.title}, ${sayWhen(event)}`}
                  aria-haspopup="dialog"
                  onClick={() => show(event)}
                >
                  {event.title}
                  {event.from && <small>{sayTime(event.from)}</small>}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      <ol className={s.list} data-on={view === "list" || undefined}>
        {[...days].map(([date, on]) => (
          <li key={date} data-today={date === day || undefined}>
            <p className={s.date}>
              <b>{Number(date.slice(8))}</b> {sayDay(date).split(" ")[0]}
            </p>
            <ul>
              {on.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    style={colour(event)}
                    aria-haspopup="dialog"
                    onClick={() => show(event)}
                  >
                    <i />
                    <span>{event.title}</span>
                    <small>
                      {[
                        event.start !== event.end && sayWhen(event),
                        event.start === event.end &&
                          event.from &&
                          sayTime(event.from),
                        event.tentative && "To be confirmed",
                        departments[event.department].name,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {inMonth.length === 0 && (
        <p className={s.none}>
          Nothing here in {sayMonth(month)}
          {only && ` for ${departments[only].name}`}.
        </p>
      )}

      <p className={s.always}>
        <b>Every week</b> Daily Prayers online, Monday to Friday, 5:30AM. Sunday
        School at 7:30AM and Sunday Service at 8:20AM.
      </p>

      {/* showModal keeps the keyboard inside, closes on Escape, and hands the
          focus back. A click outside the card closes it too. */}
      <dialog
        ref={dialogRef}
        className={s.modal}
        aria-labelledby="event-title"
        onClick={(e) => e.target === e.currentTarget && close()}
        onClose={() => {
          if (window.location.hash)
            window.history.replaceState(
              window.history.state,
              "",
              window.location.pathname,
            );
        }}
      >
        {picked && (
          <div className={s.card} style={colour(picked)}>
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
            {picked.end >= day && (picked.link || onForm) && (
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
              </p>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
