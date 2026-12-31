import type { Entry } from "./addToCalendar";
import { site } from "./site";

// When the church is live, in Lagos time (UTC+1 all year): every Sunday from
// 8:20AM to 12PM, and the special services listed here.
const special = [
  {
    name: "Crossover Service",
    when: "Thursday 31 December at 8PM",
    opens: Date.parse("2026-12-31T20:00:00+01:00"),
    closes: Date.parse("2027-01-01T01:00:00+01:00"),
  },
  {
    name: "Church Anniversary",
    when: "Sunday 10 January at 7:30AM",
    opens: Date.parse("2027-01-10T07:30:00+01:00"),
    closes: Date.parse("2027-01-10T12:00:00+01:00"),
  },
];

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

// 8:20AM in Lagos on a Sunday, 4 January 1970; every week counts from it.
const FIRST_SUNDAY = 3 * DAY + 7 * HOUR + 20 * MINUTE;
const SUNDAY_LASTS = 3 * HOUR + 40 * MINUTE;

/** The service that is on, or the next one, and the seconds until it starts
    (0 while it is on). */
export function nextService(now: number) {
  const weeks = Math.floor((now - FIRST_SUNDAY) / WEEK);
  const sundays = [weeks, weeks + 1].map((n) => {
    const opens = FIRST_SUNDAY + n * WEEK;
    return {
      name: "Live",
      when: "Sunday at 8:20AM",
      opens,
      closes: opens + SUNDAY_LASTS,
    };
  });
  const next = [...special, ...sundays]
    .filter(({ closes }) => closes > now)
    .sort((a, b) => a.opens - b.opens)[0];
  return {
    ...next,
    seconds: Math.max(0, Math.ceil((next.opens - now) / 1000)),
  };
}

/** A service for someone's own calendar. The Sunday one comes back weekly. */
export function serviceEntry({
  name,
  opens,
  closes,
}: {
  name: string;
  opens: number;
  closes: number;
}): Entry {
  // Shifted by the hour, so that UTC reads as Lagos time.
  const [start, from] = new Date(opens + HOUR).toISOString().split("T");
  const until = new Date(closes + HOUR).toISOString().split("T")[1];
  return {
    id: `live-${start}`,
    title: name === "Live" ? "Sunday Service" : name,
    start,
    end: start,
    from: from.slice(0, 5),
    until: until.slice(0, 5),
    place: "Online, on YouTube",
    link: site.live,
    weekly: name === "Live",
  };
}

/** The service on a day, by its id above. */
export function serviceById(id: string) {
  const midnight = Date.parse(`${id.replace(/^live-/, "")}T00:00:00+01:00`);
  if (Number.isNaN(midnight)) return;
  const entry = serviceEntry(nextService(midnight));
  return entry.id === id ? entry : undefined;
}

/** "2 days 9h", or "1 day 40m" when no whole hour is over; within the last
    day "9h 05m", and within the last hour "40m". */
export function timeLeft(seconds: number) {
  const total = Math.ceil(seconds / 60);
  const days = Math.floor(total / 1440);
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  if (days) {
    const rest = hours ? ` ${hours}h` : minutes ? ` ${minutes}m` : "";
    return `${days} ${days === 1 ? "day" : "days"}${rest}`;
  }
  if (!hours) return `${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

/** "2d 9h 05m"; within the last day, without the days. */
export function fullTimeLeft(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  const days = Math.floor(minutes / 1440);
  const rest = `${Math.floor(minutes / 60) % 24}h ${String(minutes % 60).padStart(2, "0")}m`;
  return days ? `${days}d ${rest}` : rest;
}
