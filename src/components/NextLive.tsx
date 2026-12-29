"use client";

import { site } from "@/lib/site";
import { useNextService } from "@/lib/useNextService";
import { Chevron } from "./heroButton";
import dot from "./JoinOnline.module.css";
import s from "./NextLive.module.css";

// YouTube asks to subscribe, which is what its reminders hang on.
const subscribe = `${site.socials.find((l) => l.label === "YouTube")!.href}?sub_confirmation=1`;

/** The service that is on now, or the days, hours and minutes until the next
    one. */
export default function NextLive() {
  const { name, when, seconds, waiting, live } = useNextService();
  const minutes = Math.ceil(seconds / 60);
  const left = [
    { n: Math.floor(minutes / 1440), unit: "day" },
    { n: Math.floor(minutes / 60) % 24, unit: "hour" },
    { n: minutes % 60, unit: "min" },
  ];

  return (
    <section
      className={s.strip}
      aria-labelledby="live-title"
      data-waiting={waiting || undefined}
    >
      <div>
        <p className={s.label}>
          {live && <span className={dot.dot} aria-hidden="true" />}
          {live ? "Live now" : "Next live service"}
        </p>
        <h2 id="live-title" className={s.title}>
          {live
            ? "Our service is on. Come and join us."
            : name === "Live"
              ? "Sunday Service"
              : name}
        </h2>
        {!live && <p className={s.when}>{when}, Lagos time</p>}
      </div>
      {!live && (
        <dl className={s.left}>
          {left.map(({ n, unit }) => (
            <div key={unit}>
              <dt>{n === 1 || unit === "min" ? unit : `${unit}s`}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
      )}
      <a
        className={`ink ${s.button}`}
        href={live ? site.live : subscribe}
        target="_blank"
        rel="noopener"
      >
        {live ? "Watch live on YouTube" : "Notify me"}
        <Chevron />
      </a>
    </section>
  );
}
