// The church's events: what one is, and which are coming. For the server and
// the browser alike; eventStore.ts is where they are read from.

/** Who runs an event, each with its colour on the calendar. */
export const departments = {
  general: { name: "General", colour: "#6a4c93" },
  men: { name: "Men of Hope", colour: "#1f6f8b" },
  women: { name: "Tikvah Woman", colour: "#b4446c" },
  evangelism: { name: "Evangelism", colour: "#1e7d6b" },
  children: { name: "Child Care", colour: "#c2691f" },
  discipleship: { name: "Discipleship", colour: "#98751a" },
  care: { name: "Church Care", colour: "#686d58" },
  ops: { name: "Hope Ops", colour: "#b85a3e" },
  leaders: { name: "Leaders’ Training", colour: "#3c7ba6" },
  holiday: { name: "Public Holiday", colour: "#c8102e" },
} as const;

export type Department = keyof typeof departments;

export type ChurchEvent = {
  id: string;
  title: string;
  /** Its first and last day, "2027-01-31". The same for most. */
  start: string;
  end: string;
  /** Lagos time, "20:00". */
  from?: string;
  until?: string;
  department: Department;
  note?: string;
  place?: string;
  /** Where to join online. */
  link?: string;
  /** Its own picture, square: a web address, or a path on this site. */
  image?: string;
  /** For leaders and workers: on the calendar, but not put forward. */
  leaders?: boolean;
  /** Anyone can come in person: offered on Plan Your Visit. */
  visit?: boolean;
  /** One of the year's big ones, put forward early. */
  featured?: boolean;
  /** The date may still change. */
  tentative?: boolean;
};

const DAY = 24 * 3600 * 1000;
const WEEKDAYS =
  "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
export const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

// Days are handled as UTC midnights, so no time zone can move them.
export const toDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) =>
  toDay(Date.parse(day) + n * DAY);
export const weekday = (day: string) => new Date(day).getUTCDay();
/** Today in Lagos, an hour ahead of UTC. */
export const today = (now: number) => toDay(now + 3600 * 1000);

/** "Sunday 10 January", or short, "Sun 10 Jan". */
export function sayDay(day: string, short = false) {
  const name = WEEKDAYS[weekday(day)];
  const month = MONTHS[Number(day.slice(5, 7)) - 1];
  const date = Number(day.slice(8));
  return short
    ? `${name.slice(0, 3)} ${date} ${month.slice(0, 3)}`
    : `${name} ${date} ${month}`;
}

/** "8PM", "8:20AM". */
export function sayTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "AM" : "PM"}`;
}

/** "Sunday 10 January", "1 – 3 January", with the time where there is one. */
export function sayWhen({ start, end, from }: ChurchEvent) {
  const time = from ? `, ${sayTime(from)}` : "";
  if (start === end) return sayDay(start) + time;
  const part = (day: string) => sayDay(day).split(" ").slice(1);
  const [first, last] = [part(start), part(end)];
  if (first[1] === last[1]) first.pop();
  return `${first.join(" ")} – ${last.join(" ")}${time}`;
}

const at = (day: string, time: string) => Date.parse(`${day}T${time}:00+01:00`);

/** When it is over; one without a time lasts the whole day. */
function endsAt({ start, end, from, until }: ChurchEvent) {
  if (!until) return at(end, "00:00") + DAY;
  // "8PM to 1AM" ends the next day.
  const late = start === end && from && until <= from;
  return at(end, until) + (late ? DAY : 0);
}

const byDate = (a: ChurchEvent, b: ChurchEvent) =>
  a.start.localeCompare(b.start) ||
  (a.from ?? "").localeCompare(b.from ?? "") ||
  a.end.localeCompare(b.end);

/** What is still to come and is for everyone, each name once: its next date. */
export function comingUp(events: ChurchEvent[], now: number) {
  const names = new Set<string>();
  return events
    .filter((e) => !e.leaders && e.department !== "holiday" && endsAt(e) > now)
    .sort(byDate)
    .filter(({ title }) => !names.has(title) && names.add(title));
}

/** The few for the home page: the big ones of the next 30 days first, then
    whatever is soonest that anyone can come to or has its own picture. Given in order of date. */
export function highlights(events: ChurchEvent[], now: number, most: number) {
  const soon = today(now + 30 * DAY);
  const open = comingUp(events, now).filter(
    (e) => e.visit || e.featured || e.image,
  );
  const big = (e: ChurchEvent) => Boolean(e.featured && e.start <= soon);
  return [...open.filter(big), ...open.filter((e) => !big(e))]
    .slice(0, most)
    .sort(byDate);
}

/** The dropdown on Plan Your Visit. */
const MOST_DAYS = 6;
const SUNDAY_ENDS = "12:00";

/** The days a visitor can say they are coming: the next three Sunday services
    and the next three events, soonest first. An event on a Sunday shares that
    Sunday's line; more Sundays make up for missing events. */
export function visitDays(events: ChurchEvent[], now: number) {
  const day = today(now);
  const open = events.filter((e) => e.visit && endsAt(e) > now).sort(byDate);

  const first = addDays(day, (7 - weekday(day)) % 7);
  const sundays = Array.from({ length: MOST_DAYS + 1 }, (_, i) =>
    addDays(first, i * 7),
  )
    .filter((date) => at(date, SUNDAY_ENDS) > now)
    .map((date) => {
      const also = open.filter((e) => e.start === date && e.end === date);
      return {
        date,
        // (Said short when there is more to say, to stay on one line.)
        label: [
          sayDay(date, also.length > 0),
          ...also.map((e) => e.title),
        ].join(", "),
      };
    });
  const others = open
    .filter((e) => e.start !== e.end || weekday(e.start) !== 0)
    .slice(0, MOST_DAYS / 2)
    .map((e) => {
      const date = e.start < day && day <= e.end ? day : e.start;
      return { date, label: `${sayDay(date, true)}, ${e.title}` };
    });
  return [...others, ...sundays.slice(0, MOST_DAYS - others.length)].sort(
    (a, b) => a.date.localeCompare(b.date),
  );
}
