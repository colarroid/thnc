"use client";

import Image from "next/image";
import { timeLeft } from "@/lib/service";
import { site } from "@/lib/site";
import { useNextService } from "@/lib/useNextService";
import { Chevron } from "./heroButton";
import dot from "./JoinOnline.module.css";
import s from "./LivePanel.module.css";

/** The service that is on now, or how long until the next one. */
export default function LivePanel() {
  const { name, when, seconds, waiting, live } = useNextService();
  const special = name !== "Live";

  return (
    <section className={s.panel} aria-labelledby="live-title">
      <div className={s.text} data-waiting={waiting || undefined}>
        <p className={s.label}>
          {live && <span className={dot.dot} aria-hidden="true" />}
          {live ? "Live now" : "Next live service"}
        </p>
        <h2 id="live-title" className={s.title}>
          {live
            ? "Our service is on. Come and join us."
            : `${special ? name : "Sunday service"} in ${timeLeft(seconds)}`}
        </h2>
        {!live && <p className={s.when}>{when}, Lagos time</p>}
        <a
          className={`ink ${s.button}`}
          href={site.live}
          target="_blank"
          rel="noopener"
        >
          {live ? "Watch live on YouTube" : "Go to our YouTube channel"}
          <Chevron />
        </a>
      </div>
      <div className={s.picture}>
        <Image
          src="/images/woman-praying.jpg"
          alt="A woman praying during a service"
          fill
          loading="eager"
          sizes="(max-width: 767px) 100vw, 45vw"
        />
      </div>
    </section>
  );
}
