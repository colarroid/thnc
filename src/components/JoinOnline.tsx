"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { timeLeft } from "@/lib/service";
import { site } from "@/lib/site";
import { useNextService } from "@/lib/useNextService";
import s from "./JoinOnline.module.css";

/** A link to the Watch page, or from there to the livestream itself. It
    counts down to the next service (service.ts); while one is on, it says
    Join Online, with a blinking red dot. `timerClassName` is added while it
    counts. */
export default function JoinOnline({
  className = "",
  timerClassName = "",
  onClick,
}: {
  className?: string;
  timerClassName?: string;
  onClick?: () => void;
}) {
  const { name, when, seconds, waiting, live } = useNextService();
  const watching = usePathname() === site.joinOnline;

  return (
    <Link
      className={live ? className : `${s.timer} ${className} ${timerClassName}`}
      href={watching ? site.live : site.joinOnline}
      {...(watching && { target: "_blank", rel: "noopener" })}
      data-waiting={waiting || undefined}
      onClick={onClick}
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
            {name} in {timeLeft(seconds)}
          </span>
        </>
      )}
    </Link>
  );
}
