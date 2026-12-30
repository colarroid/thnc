"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import s from "./page.module.css";

/** A group: its banner, which turns over to what it is about (`children`). A
    mouse turns it by resting on it; a tap or the button turns it too. */
export default function GroupCard({
  name,
  who,
  banner,
  children,
}: {
  name: string;
  who: string;
  banner: { src: string; alt: string };
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <div
        className={s.flip}
        data-open={open || undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
        onClick={(e) => {
          const { pointerType } = e.nativeEvent as PointerEvent;
          if (pointerType === "mouse" || (e.target as Element).closest("a"))
            return;
          setOpen(!open);
        }}
      >
        <div className={s.faces}>
          <div className={s.front} aria-hidden={open}>
            <Image
              src={banner.src}
              alt={banner.alt}
              fill
              quality={90}
              sizes="(max-width: 767px) 78vw, (max-width: 991px) 46vw, 24vw"
            />
          </div>
          <div className={s.back} inert={!open}>
            {children}
          </div>
        </div>
        <button
          type="button"
          className={s.turn}
          aria-expanded={open}
          aria-label={`About ${name}`}
        />
      </div>
      <h3>{name}</h3>
      <p className={s.who}>{who}</p>
    </li>
  );
}
