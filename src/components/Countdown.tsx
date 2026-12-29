"use client";

import { fullTimeLeft } from "@/lib/service";
import { useNextService } from "@/lib/useNextService";
import s from "./JoinOnline.module.css";

/** The time until the next service in full, as plain text. */
export default function Countdown() {
  const { name, when, seconds, waiting, live } = useNextService();
  if (live) return <span>Our service is on now</span>;

  const title = name === "Live" ? "Sunday Service" : name;
  return (
    <span className={s.timer} data-waiting={waiting || undefined}>
      <span className="sr-only">
        {title}: {when}, Lagos time
      </span>
      <span aria-hidden="true">
        {title} in {fullTimeLeft(seconds)}
      </span>
    </span>
  );
}
