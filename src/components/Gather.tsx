import Link from "next/link";
import { site } from "@/lib/site";
import { Chevron } from "./heroButton";
import Pillars from "./Pillars";
import Words from "./Words";
import s from "./Gather.module.css";

const { map } = site.contact;

// Drawn on a 64 by 64 grid; each line draws itself in as the icon appears.
const CHURCH = [
  "M4 58h56",
  "M32 4v11M28.5 8h7",
  "M25 27v-6l7-6 7 6v6",
  "M19 58V32l13-9 13 9v26",
  "M19 38 9 44v14M45 38l10 6v14",
  "M27 58V48a5 5 0 0 1 10 0v10M32 43v15",
  "M32 31a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
];
// The church's mark: a heartbeat running into a ring.
const MARK = [
  "M2.4 26.1C6 27.3 11 27.6 15 27.6C20.5 27.6 21.6 24.3 26 24.3C28.4 24.3 28.1 27.8 30 27.8C31.8 27.8 34.7 19.5 35.1 15L35.6 6.6L36.9 44L38.7 35L41.5 21.6C42 19.6 42.7 20.6 42.9 22C43.2 24.4 43.8 25.8 44.7 25.8C45.7 25.8 45.9 23.8 47 23.8C48.4 23.8 48.2 27.2 52 27.2C56 27.2 57.6 23.6 61.2 23.5",
  "M41.3 32.8A13.05 13.05 0 1 1 34.2 32.5L34.8 36.3A9.2 9.2 0 1 0 40.6 36.7Z",
];
const HANDS = [
  "M12 7.9C11.3 5.4 12.7 3.8 14.9 4.9C18.8 7.2 22.6 10 25.8 12.8C29.7 16.4 34.3 19.9 36.4 23.8C38.2 27.7 37.5 32.7 41.1 37.5",
  "M28.3 15.3C28.7 12.8 30.1 11.1 31.3 12.1C32.4 13.6 31.8 16.4 32.6 18.9",
  "M12.7 8.6C14.1 7.2 15.6 7.9 17 9.7L24.8 18.5C26.2 20.3 27.6 21.5 29.4 22.8",
  "M13.1 13.9C12.4 11.8 14.1 11.4 15.6 13.2C17.7 16.4 19.8 20.6 23 24.5",
  "M13.3 14.3C15.2 18.2 17.7 22.4 18.8 27.7C19.6 33.7 21.9 37.3 25.5 40.1C28.3 42.2 31.1 44.4 33.3 46.8",
  "M12 7.9C11 11.8 11.7 15.7 10.6 20.6C9.5 24.5 11.7 27.4 13.4 31.3C14.9 35.2 17 38.7 19.8 44.4",
  "M13.8 18.2C13.4 21.7 14.1 24.9 17 27.4",
  "M33.6 47.2C36.8 43.3 40 39 43.9 36.9C47.4 35.5 50.6 37.6 53.8 41.2",
  "M33.6 47.2C32.9 51.1 34.3 53.6 37.9 52.9C40.7 52.5 42.5 51.8 42.5 48.6C42.8 44.4 45.7 40.8 48.8 37.6",
  "M35.4 53.4C32.2 54.3 31.1 57.8 33.6 59C37.5 59.6 41.4 56 42.5 50",
  "M16.6 40.8C14.5 45.1 15.2 50.4 18.4 53.6C22.3 56.7 29 54.6 32.9 49",
  "M16.3 50C20.5 52.1 25.5 49 28.3 43.3",
];
const ways = [
  {
    icon: HANDS,
    title: "Daily Prayers",
    text: "Start your day with purpose, join us for Daily prayers every Monday to Friday from 5:30 AM to 6:00 AM.",
    href: site.zoom,
    action: "Join on Zoom",
  },
  {
    icon: MARK,
    title: "FEED",
    text: "Join us every Friday at 7:00 PM for FEED, our online weekday service. Come be part of a time of the Word and fellowship.",
    href: site.zoom,
    action: "Join on Zoom",
  },
  {
    icon: CHURCH,
    title: "Sunday Service",
    text: "Experience life-changing teachings, vibrant worship and a community rooted in Christ.\nJoin us this Sunday for Sunday School at 7:30 AM and Church Service at 8:20 AM.",
    href: map,
    action: "Get Directions",
  },
];

/** The three ways to join the church, side by side with a line between them
    and at both ends; then what they will find there. */
export default function Gather() {
  return (
    <section className={s.gather} aria-labelledby="gather-title">
      <div className={s.head}>
        <div>
          <p className={s.label} data-reveal="">
            Join Us
          </p>
          <h2 id="gather-title" className={s.title} data-reveal="lines">
            <Words>
              {
                "There’s a place for you at Hope\u00a0Nation, in person or online."
              }
            </Words>
          </h2>
        </div>
        <Link href="/plan-your-visit" className={`ink ${s.visit}`}>
          Plan your visit <Chevron />
        </Link>
      </div>
      <div className={s.ways}>
        {ways.map(({ icon, title, text, href, action }) => (
          <article key={title} className={s.way}>
            <svg
              className={s.icon}
              viewBox="0 0 64 64"
              aria-hidden="true"
              data-reveal="fade"
            >
              {icon.map((d) => (
                <path key={d} d={d} pathLength={1} />
              ))}
            </svg>
            <h3>{title}</h3>
            <p>{text}</p>
            <a
              className={`ink ${s.button}`}
              href={href}
              target="_blank"
              rel="noopener"
            >
              {action}
            </a>
          </article>
        ))}
      </div>
      <Pillars />
    </section>
  );
}
