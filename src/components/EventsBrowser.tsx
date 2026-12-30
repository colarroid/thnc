"use client";

import { useEffect, useRef, useState } from "react";
import { departments, type ChurchEvent, type Department } from "@/lib/events";
import Calendar, { Found } from "./Calendar";
import EventCards from "./EventCard";
import EventDialog from "./EventDialog";
import { Pick } from "./FormFields";
import s from "./EventsBrowser.module.css";

const tabs = [
  { id: "coming", name: "Coming up" },
  { id: "calendar", name: "Calendar" },
] as const;
type Tab = (typeof tabs)[number]["id"];

const ALL = "All ministries";
/** How many cards there are until a ministry or a search is chosen. */
const FEW = 8;

const plain = (text: string) => text.toLowerCase().replace(/[‘’']/g, "");

/** The Events page: what is coming up as cards, and the whole calendar, both
    by ministry and by search. Addresses ending in #calendar open on that, and
    ones ending in an event's id open that event. */
export default function EventsBrowser({
  coming,
  events,
  day,
}: {
  coming: ChurchEvent[];
  events: ChurchEvent[];
  /** Today. */
  day: string;
}) {
  const [tab, setTab] = useState<Tab>("coming");
  const [month, setMonth] = useState(day.slice(0, 7));
  const [only, setOnly] = useState<Department | null>(null);
  const [words, setWords] = useState("");
  const [picked, setPicked] = useState<ChurchEvent | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  /** The address says which tab is open, so it can be shared. */
  const say = (to: Tab) =>
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + (to === "calendar" ? "#calendar" : ""),
    );
  const open = (to: Tab) => {
    setTab(to);
    say(to);
  };

  useEffect(() => {
    const read = () => {
      const { hash, search } = window.location;
      const id = decodeURIComponent(hash.slice(1));
      const event = events.find((e) => e.id === id);
      if (!event && id !== "calendar" && !search.includes("view=calendar"))
        return;
      setTab("calendar");
      if (event) {
        setMonth(event.start.slice(0, 7));
        setPicked(event);
      }
      // (#calendar is on the section, so the browser goes there itself.)
      if (id !== "calendar")
        sectionRef.current?.scrollIntoView({ behavior: "instant" });
    };
    const raf = requestAnimationFrame(read);
    window.addEventListener("hashchange", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", read);
    };
  }, [events]);

  const inUse = (Object.keys(departments) as Department[]).filter((d) =>
    events.some((e) => e.department === d),
  );
  const looked = plain(words).split(/\s+/).filter(Boolean);
  const fits = (e: ChurchEvent) => {
    if (only && e.department !== only) return false;
    const about = plain(
      [e.title, departments[e.department].name, e.place, e.note].join(" "),
    );
    return looked.every((word) => about.includes(word));
  };
  const narrowed = Boolean(only || looked.length);
  const cards = narrowed ? coming.filter(fits) : coming.slice(0, FEW);
  const shown = events.filter(fits);
  const found = looked.length ? shown.filter((e) => e.end >= day) : [];

  const count = (tab === "coming" ? cards : looked.length ? found : shown)
    .length;
  const who = only ? departments[only].name : undefined;
  const nothing = [
    looked.length ? `Nothing found for “${words.trim()}”` : "Nothing coming up",
    who && ` ${looked.length ? "in" : "for"} ${who}`,
    ".",
  ]
    .filter(Boolean)
    .join("");

  return (
    <section
      ref={sectionRef}
      id="calendar"
      className={s.events}
      aria-label="Events"
    >
      <div className={s.bar}>
        <div role="tablist" aria-label="Events" className={s.tabs}>
          {tabs.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls="events-panel"
              tabIndex={tab === id ? 0 : -1}
              onClick={() => open(id)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                const to = id === "coming" ? "calendar" : "coming";
                open(to);
                document.getElementById(`tab-${to}`)?.focus();
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={s.tools}>
          <div className={s.pick}>
            <label className="sr-only" htmlFor="field-ministry">
              Ministry
            </label>
            <Pick
              name="ministry"
              label="Ministry"
              options={[ALL, ...inUse.map((d) => departments[d].name)]}
              value={who ?? ALL}
              onPick={(name) =>
                setOnly(inUse.find((d) => departments[d].name === name) ?? null)
              }
            />
          </div>
          <label className={s.search}>
            <span className="sr-only">Search events</span>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <circle cx="7" cy="7" r="5" strokeWidth="1.4" />
              <path d="m11 11 3.5 3.5" strokeWidth="1.4" />
            </svg>
            <input
              type="search"
              placeholder="Search events"
              autoComplete="off"
              value={words}
              onChange={(e) => setWords(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div id="events-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "coming" ? (
          cards.length > 0 ? (
            <EventCards events={cards} onPick={setPicked} />
          ) : (
            <div className={s.none}>
              <p>
                {narrowed
                  ? nothing
                  : "Nothing is planned just yet. We still meet every Sunday at 8:20AM."}
              </p>
              {narrowed && (
                <button type="button" onClick={() => open("calendar")}>
                  Look in the calendar
                </button>
              )}
            </div>
          )
        ) : looked.length === 0 ? (
          <Calendar
            events={events}
            shown={shown}
            who={who}
            day={day}
            month={month}
            onMonth={setMonth}
            onPick={setPicked}
          />
        ) : found.length > 0 ? (
          <Found events={found} day={day} onPick={setPicked} />
        ) : (
          <div className={s.none}>
            <p>{nothing}</p>
          </div>
        )}
      </div>
      <p className="sr-only" role="status">
        {narrowed && `${count} ${count === 1 ? "event" : "events"}`}
      </p>

      <EventDialog
        event={picked}
        events={events}
        day={day}
        onClose={() => {
          setPicked(null);
          say(tab);
        }}
      />
    </section>
  );
}
