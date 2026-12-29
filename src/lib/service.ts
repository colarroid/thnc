// When the church is live, in Lagos time (UTC+1 all year): every Sunday from
// 8:20AM to 12PM, and the special services listed here.
const special = [
  {
    name: "Crossover Service",
    when: "Thursday 31 December at 8PM",
    opens: Date.parse("2026-12-31T20:00:00+01:00"),
    closes: Date.parse("2027-01-01T01:00:00+01:00"),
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

// (Newer versions put a comma after the weekday; older ones don't.)
const day = (at: number, weekday: "long" | "short") =>
  new Date(at)
    .toLocaleDateString("en-GB", {
      weekday,
      day: "numeric",
      month: weekday,
      timeZone: "Africa/Lagos",
    })
    .replace(",", "");

/** The days a visitor can say they are coming: the special services and the
    next four Sundays, soonest first. */
export function visitDays(now: number) {
  const weeks = Math.floor((now - FIRST_SUNDAY) / WEEK);
  const sundays = [0, 1, 2, 3, 4].map((n) => {
    const opens = FIRST_SUNDAY + (weeks + n) * WEEK;
    return { opens, closes: opens + SUNDAY_LASTS, label: day(opens, "long") };
  });
  return [
    ...special.map(({ name, opens, closes }) => ({
      opens,
      closes,
      label: `${day(opens, "short")}, ${name}`,
    })),
    ...sundays.filter(({ closes }) => closes > now).slice(0, 4),
  ]
    .filter(({ closes }) => closes > now)
    .sort((a, b) => a.opens - b.opens)
    .map(({ opens, label }) => ({
      label,
      // The date in Lagos, an hour ahead of UTC.
      date: new Date(opens + HOUR).toISOString().slice(0, 10),
    }));
}

/** "2 days"; within the last day, "9h 05m". */
export function timeLeft(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  const days = Math.floor(minutes / 1440);
  if (days) return days === 1 ? "1 day" : `${days} days`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

/** "2d 9h 05m"; within the last day, without the days. */
export function fullTimeLeft(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  const days = Math.floor(minutes / 1440);
  const rest = `${Math.floor(minutes / 60) % 24}h ${String(minutes % 60).padStart(2, "0")}m`;
  return days ? `${days}d ${rest}` : rest;
}
