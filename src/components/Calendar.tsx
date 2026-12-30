"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  addDays,
  departments,
  MONTHS,
  sayDay,
  sayTime,
  sayWhen,
  weekday,
  type ChurchEvent,
} from "@/lib/events";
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

/** Events by the day they start, or the `from` day if that was earlier. */
function DayList({
  events,
  from,
  day,
  on,
  onPick: show,
}: {
  events: ChurchEvent[];
  from: string;
  day: string;
  /** Shown on wide screens too. */
  on: boolean;
  onPick: (event: ChurchEvent) => void;
}) {
  const days = new Map<string, ChurchEvent[]>();
  for (const e of [...events].sort((a, b) => a.start.localeCompare(b.start))) {
    const date = e.start < from ? from : e.start;
    days.set(date, [...(days.get(date) ?? []), e]);
  }
  return (
    <ol className={s.list} data-on={on || undefined}>
      {[...days].map(([date, some]) => (
        <li key={date} data-today={date === day || undefined}>
          <p className={s.date}>
            <b>{Number(date.slice(8))}</b> {sayDay(date).split(" ")[0]}
          </p>
          <ul>
            {some.map((event) => (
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
  );
}

/** What a search found: everything still to come, month after month. */
export function Found({
  events,
  day,
  onPick,
}: {
  events: ChurchEvent[];
  day: string;
  onPick: (event: ChurchEvent) => void;
}) {
  const months = new Map<string, ChurchEvent[]>();
  for (const e of [...events].sort((a, b) => a.start.localeCompare(b.start))) {
    const month = (e.start < day ? day : e.start).slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), e]);
  }
  return (
    <div className={s.calendar}>
      {[...months].map(([month, some]) => (
        <section key={month} className={s.found}>
          <h2 className={s.title}>
            {sayMonth(month)} <span>{month.slice(0, 4)}</span>
          </h2>
          <DayList events={some} from={day} day={day} on onPick={onPick} />
        </section>
      ))}
    </div>
  );
}

/** The whole calendar, a month at a time: as a grid, or a list (always a list
    on phones). */
export default function Calendar({
  events,
  shown,
  who,
  day,
  month,
  onMonth: setMonth,
  onPick: show,
}: {
  /** All of them, for how far the months go. */
  events: ChurchEvent[];
  /** Those to show. */
  shown: ChurchEvent[];
  /** Whose they are, when not everyone's. */
  who?: string;
  /** Today. */
  day: string;
  /** "2027-01" */
  month: string;
  onMonth: (month: string) => void;
  onPick: (event: ChurchEvent) => void;
}) {
  const [view, setView] = useState<"month" | "list">("month");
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

  // The row of months can be wider than the screen: keep this one in sight.
  useEffect(() => {
    const list = monthsRef.current;
    const at = list?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (list && at)
      list.scrollTo({
        left: at.offsetLeft - (list.clientWidth - at.offsetWidth) / 2,
      });
  }, [month]);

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

  return (
    <div className={s.calendar}>
      <div className={s.head}>
        <h2 className={s.title} aria-live="polite">
          {sayMonth(month)} <span>{month.slice(0, 4)}</span>
        </h2>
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

      <DayList
        events={inMonth}
        from={`${month}-01`}
        day={day}
        on={view === "list"}
        onPick={show}
      />
      {inMonth.length === 0 && (
        <p className={s.none}>
          Nothing here in {sayMonth(month)}
          {who && ` for ${who}`}.
        </p>
      )}

      <p className={s.always}>
        <b>Every week</b> Daily Prayers online, Monday to Friday, 5:30AM. Sunday
        School at 7:30AM and Sunday Service at 8:20AM.
      </p>
    </div>
  );
}
