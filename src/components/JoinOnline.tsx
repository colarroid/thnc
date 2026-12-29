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

/** Counts down to the next service (service.ts). While one is on, it is the
    Join Online button, with a blinking red dot. */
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

  if (now !== null && t === 0)
    return (
      <a
        className={className}
        href={site.joinOnline}
        target="_blank"
        rel="noopener"
      >
        <span className={s.dot} aria-hidden="true" />
        Join Online
      </a>
    );

  return (
    <span
      className={`${s.timer} ${timerClassName}`}
      data-waiting={now === null || undefined}
    >
      <span className="sr-only">
        {name}: {when}, Lagos time
      </span>
      <span aria-hidden="true">
        {name} in {timeLeft(t)}
      </span>
    </span>
  );
}
