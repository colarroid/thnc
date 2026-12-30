import type { CSSProperties } from "react";
import { Archivo } from "next/font/google";
import Link from "next/link";
import PillarList from "./PillarList";
import s from "./Pillars.module.css";

const archivo = Archivo({ subsets: ["latin"], weight: "500" });

// `colour` is the row's while the pointer is on it; `label` is the "Read more"
// label's fill and text there.
const pillars = [
  {
    name: "Powerful teachings",
    href: "/watch",
    parts: ["Sunday School", "FEED", "Recalibrate", "Sermons online"],
    colour: "#d40027",
    label: ["#1a1410", "#ffd9a0"],
  },
  {
    name: "Vibrant worship",
    href: "/plan-your-visit",
    parts: ["Sunday Service", "Thanksgiving", "Crossover Service"],
    colour: "#a85a00",
    label: ["#d40027", "#ffffff"],
  },
  {
    name: "Community",
    href: "/get-involved",
    parts: ["Men of Hope", "Tikvah Woman", "Child Care", "Church Care"],
    colour: "#a3245a",
    label: ["#ffc95c", "#3a2200"],
  },
  {
    name: "Faith in Christ",
    href: "/contact-us",
    parts: ["Daily Prayers", "Fasting & Prayers", "Street Church"],
    colour: "#8c1226",
    label: ["#ffb9c4", "#4a0815"],
  },
];

/** What the church is about, in four big lines; the end of "Join us". */
export default function Pillars() {
  return (
    <div className={archivo.className}>
      <PillarList>
        {pillars.map(({ name, href, parts, colour, label }, i) => (
          <li
            key={name}
            className={s.row}
            style={
              {
                "--colour": colour,
                "--label-fill": label[0],
                "--label-text": label[1],
                "--turn": `${i * 110}ms`,
              } as CSSProperties
            }
          >
            {/* In the first row, so the columns above still meet its line. */}
            {i === 0 && <p className={s.expect}>What to expect</p>}
            <Link href={href} className={s.name}>
              {name}
            </Link>
            <span className={s.parts}>
              {parts.map((part) => (
                <span key={part}>{part}</span>
              ))}
            </span>
          </li>
        ))}
      </PillarList>
    </div>
  );
}
