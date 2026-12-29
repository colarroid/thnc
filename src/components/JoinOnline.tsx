"use client";

import { useSyncExternalStore } from "react";
import { nextService, timeLeft } from "@/lib/service";
import { site } from "@/lib/site";
import s from "./JoinOnline.module.css";

const everySecond = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
};
const clock = () => Math.floor(Date.now() / 1000) * 1000;
const unknown = () => null;

/** A link to the livestream. It counts down to the next service (service.ts);
    while one is on, it says Join Online, with a blinking red dot.
    `timerClassName` is added while it counts. */
export default function JoinOnline({
  className = "",
  timerClassName = "",
}: {
  className?: string;
  timerClassName?: string;
}) {
  // Not known until the page runs in the browser; it holds its place till then.
  const now = useSyncExternalStore<number | null>(everySecond, clock, unknown);
  const { name, when, seconds: t } = nextService(now ?? 0);

  const live = now !== null && t === 0;

  return (
    <a
      className={live ? className : `${s.timer} ${className} ${timerClassName}`}
      href={site.joinOnline}
      target="_blank"
      rel="noopener"
      data-waiting={now === null || undefined}
    >
      {live ? (
        <>
          <span className={s.dot} aria-hidden="true" />
          Join Online
        </>
      ) : (
        <>
          <span className="sr-only">
            Join Online. {name}: {when}, Lagos time
          </span>
          <span aria-hidden="true">
            {name} in {timeLeft(t)}
          </span>
        </>
      )}
    </a>
  );
}
