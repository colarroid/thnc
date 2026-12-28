"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { Minister } from "@/lib/ministers";
import s from "./Bio.module.css";

/** "Read bio", and the full-screen bio it opens. */
export default function Bio({ person }: { person: Minister }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();

  // showModal keeps the keyboard inside, closes on Escape, and hands focus
  // back to the button that opened it.
  useEffect(() => {
    document.documentElement.classList.toggle(s.locked, open);
    return () => document.documentElement.classList.remove(s.locked);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={s.open}
        aria-label={`Read bio of ${person.name}`}
        aria-haspopup="dialog"
        onClick={() => {
          ref.current?.showModal();
          ref.current?.scrollTo(0, 0);
          setOpen(true);
        }}
      >
        Read bio
      </button>
      <dialog
        ref={ref}
        className={s.modal}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
      >
        <button
          type="button"
          className={s.close}
          onClick={() => ref.current?.close()}
        >
          Close
        </button>
        <div className={s.inner}>
          <div className={s.photo}>
            <Image
              src={person.photo}
              alt={`Portrait of ${person.name}`}
              fill
              sizes="(max-width: 767px) 92vw, (max-width: 991px) 50vw, 36vw"
            />
          </div>
          <div>
            <h2 id={titleId} className={s.name}>
              {person.name}
            </h2>
            <p className={s.role}>{person.role}</p>
            <div className={s.text}>
              {person.bio?.map((p) => (
                // *Asterisks* mark a title in italics.
                <p key={p}>
                  {p
                    .split("*")
                    .map((t, i) => (i % 2 ? <cite key={i}>{t}</cite> : t))}
                </p>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
