"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Chevron } from "@/components/heroButton";
import Words from "@/components/Words";
import { serving } from "@/lib/connect";
import s from "./page.module.css";

type Photo = { src: string; alt: string; at: string };

/** Worship's own, and beside the departments without one. */
const singing: Photo = {
  src: "/images/connect/singing.webp",
  alt: "Three singers leading worship at Hope Nation",
  at: "57% 40%",
};

const photos: Record<string, Photo[] | undefined> = {
  Hospitality: [
    {
      src: "/images/connect/hospitality.webp",
      alt: "Four members of the hospitality team at Hope Nation, in black jackets and pink",
      at: "50% 40%",
    },
  ],
  "Creative and Media": [
    {
      src: "/images/connect/sound-desk.webp",
      alt: "The media team at the sound desk during a service at Hope Nation",
      at: "24% 50%",
    },
    {
      src: "/images/connect/social-media.webp",
      alt: "A member of the social media team filming a service on her phone",
      at: "36% 50%",
    },
  ],
  Worship: [singing],
  Discipleship: [
    {
      src: "/images/connect/discipleship.webp",
      alt: "Members of Hope Nation talking together in a small group",
      at: "85% 50%",
    },
  ],
  Childcare: [
    {
      src: "/images/connect/child-care.webp",
      alt: "A teacher with the children at Hope Nation, one of them with his arms in the air",
      at: "62% 50%",
    },
  ],
  Outreach: [
    {
      src: "/images/connect/outreach.webp",
      alt: "People from the neighbourhood listening at a Hope Nation outreach on the street",
      at: "76% 50%",
    },
  ],
  Administration: [
    {
      src: "/images/connect/administration.webp",
      alt: "A member of the administration team helping a woman sign in at Hope Nation",
      at: "42% 50%",
    },
  ],
};
const shown = Object.values(photos).flatMap((own) => own ?? []);

/** How long each photo stays, in a department with more than one. */
const EACH_MS = 5000;

/** The departments, each opening on what it does and its teams, beside a photo of the one that
    is open. On phones a department's own photos open with it instead. */
export default function TeamList() {
  const [open, setOpen] = useState(serving[0].name);
  const own = photos[open] ?? [singing];
  const [turn, setTurn] = useState(0);
  const photo = own[turn % own.length];

  useEffect(() => {
    if (own.length < 2) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setTurn((n) => n + 1), EACH_MS);
    return () => clearInterval(timer);
  }, [own.length]);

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
        <p className={s.label} data-reveal="">
          Serve
        </p>
        <h2 id="teams-title" className={s.title} data-reveal="lines">
          <Words>{"Use your gifts in a team."}</Words>
        </h2>
        <ul className={s.list} data-reveal-each="">
          {/* One name between them: opening one closes the last. */}
          {serving.map(({ name, teams, text }, i) => {
            return (
              <li key={name}>
                <details
                  name="team"
                  open={i === 0}
                  onToggle={(e) => {
                    if (!e.currentTarget.open) return;
                    setOpen(name);
                    setTurn(0);
                  }}
                >
                  <summary>
                    <h3>{name}</h3>
                  </summary>
                  <p className={s.text}>{text}</p>
                  {teams && (
                    <ul className={`${s.text} ${s.inside}`}>
                      {teams.map((team) => (
                        <li key={team}>{team}</li>
                      ))}
                    </ul>
                  )}
                  {photos[name]?.map(({ src, alt, at }) => (
                    <div key={src} className={s.own}>
                      <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes="130vw"
                        style={{ objectPosition: at }}
                      />
                    </div>
                  ))}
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
