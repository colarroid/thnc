import { addDays, type ChurchEvent } from "./events";
import { site } from "./site";

/** What a calendar needs to know of an event. */
export type Entry = Pick<
  ChurchEvent,
  "id" | "title" | "start" | "end" | "from" | "until"
> &
  Partial<Pick<ChurchEvent, "note" | "place" | "link" | "tentative">> & {
    /** It comes back every week. */
    weekly?: boolean;
  };

/** Where an event sits in someone's own calendar. One without a time takes
    the whole day (or days), and one without an end takes an hour. One with a
    time on several days comes back at that time on each (see `again`). */
function span({ start, end, from, until }: Entry) {
  const plain = (s: string) => s.replace(/[-:]|\.\d+/g, "");
  if (!from)
    return { days: true, from: plain(start), to: plain(addDays(end, 1)) };
  const at = (day: string, time: string) =>
    Date.parse(`${day}T${time}:00+01:00`);
  const opens = at(start, from);
  let closes = until ? at(start, until) : opens + 3600 * 1000;
  // "8PM to 1AM" ends the next day.
  if (closes <= opens) closes += 24 * 3600 * 1000;
  const utc = (ms: number) => plain(new Date(ms).toISOString());
  return { days: false, from: utc(opens), to: utc(closes) };
}

/** How it comes back: every week, or on each of its days. */
function again({ start, end, from, weekly }: Entry) {
  if (weekly) return "RRULE:FREQ=WEEKLY";
  if (!from || start === end) return;
  const days = (Date.parse(end) - Date.parse(start)) / (24 * 3600 * 1000) + 1;
  return `RRULE:FREQ=DAILY;COUNT=${days}`;
}

const about = ({ note, link, tentative }: Entry) =>
  [
    note,
    tentative && !note && "This date is still to be confirmed.",
    link && `Join online: ${link}`,
  ]
    .filter(Boolean)
    .join("\n");
const title = (event: Entry) => `${event.title}, ${site.name}`;

/** Google Calendar, with the event filled in. */
export function googleCalendar(event: Entry) {
  const { from, to } = span(event);
  const recur = again(event);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: title(event),
    dates: `${from}/${to}`,
    details: about(event),
    location: event.place ?? "",
    ctz: "Africa/Lagos",
    ...(recur && { recur }),
  })}`;
}

/** The file Apple's, Outlook's and other calendars open. */
export function calendarFile(event: Entry) {
  const { days, from, to } = span(event);
  const text = (s: string) =>
    s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const day = days ? ";VALUE=DATE" : "";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${site.name}//Events//EN`,
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@thehopenation.church`,
    `DTSTAMP:${event.start.replace(/-/g, "")}T000000Z`,
    `DTSTART${day}:${from}`,
    `DTEND${day}:${to}`,
    again(event),
    `SUMMARY:${text(title(event))}`,
    event.place && `LOCATION:${text(event.place)}`,
    about(event) && `DESCRIPTION:${text(about(event))}`,
    // A reminder, half an hour before.
    ...(days
      ? []
      : [
          "BEGIN:VALARM",
          "ACTION:DISPLAY",
          `DESCRIPTION:${text(title(event))}`,
          "TRIGGER:-PT30M",
          "END:VALARM",
        ]),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  // Long lines carry on, after a space, on the next.
  return lines
    .filter((line): line is string => Boolean(line))
    .map((line) => line.match(/.{1,60}/gu)!.join("\r\n "))
    .join("\r\n")
    .concat("\r\n");
}
