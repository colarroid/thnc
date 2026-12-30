"use client";

import { useState } from "react";
import Image from "next/image";
import { Chevron } from "@/components/heroButton";
import { teams } from "@/lib/connect";
import s from "./page.module.css";

type Photo = { src: string; alt: string; at: string };

/** For the teams without a photo of their own. */
const everyone: Photo = {
  src: "/images/connect/singing.webp",
  alt: "Three singers leading worship at Hope Nation",
  at: "57% 40%",
};

const photos: Partial<Record<(typeof teams)[number]["name"], Photo>> = {
  "Child Care": {
    src: "/images/connect/child-care.webp",
    alt: "A teacher with the children at Hope Nation, one of them with his arms in the air",
    at: "62% 50%",
  },
  Media: {
    src: "/images/connect/media.webp",
    alt: "A member of the media team filming a service at Hope Nation",
    at: "48% 30%",
  },
};
const shown = [everyone, ...Object.values(photos)];

/** The serving teams, each opening on what it does, beside a photo of the one
    that is open. On phones a team's own photo opens with it instead. */
export default function TeamList() {
  const [open, setOpen] = useState<(typeof teams)[number]["name"]>(
    teams[0].name,
  );
  const photo = photos[open] ?? everyone;

  return (
    <section className={s.teams} aria-labelledby="teams-title">
      <div className={s.picture} data-reveal="image">
        {shown.map(({ src, alt, at }) => (
          <div
            key={src}
            data-on={src === photo.src || undefined}
            aria-hidden={src !== photo.src}
          >
            <Image
              src={src}
              alt={alt}
              fill
              quality={90}
              sizes="(max-width: 767px) 130vw, 65vw"
              style={{ objectPosition: at }}
            />
          </div>
        ))}
      </div>
      <div>
        <p className={s.label}>Serve</p>
        <h2 id="teams-title" className={s.title}>
          Use your gifts on a team.
        </h2>
        <ul className={s.list} data-reveal-each="">
          {/* One name between them: opening one closes the last. */}
          {teams.map(({ name, text }, i) => {
            const own = photos[name];
            return (
              <li key={name}>
                <details
                  name="team"
                  open={i === 0}
                  onToggle={(e) => e.currentTarget.open && setOpen(name)}
                >
                  <summary>
                    <h3>{name}</h3>
                  </summary>
                  <p className={s.text}>{text}</p>
                  {own && (
                    <div className={s.own}>
                      <Image src={own.src} alt={own.alt} fill sizes="92vw" />
                    </div>
                  )}
                </details>
              </li>
            );
          })}
        </ul>
        <a className={`ink ${s.button}`} href="#serve">
          Serve on a team <Chevron />
        </a>
      </div>
    </section>
  );
}
