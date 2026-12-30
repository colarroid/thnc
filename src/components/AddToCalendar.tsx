"use client";

import { useEffect, useId, useRef, useState } from "react";
import { googleCalendar, type Entry } from "@/lib/addToCalendar";
import s from "./AddToCalendar.module.css";

/** Puts an event in someone's own calendar: first which one, then there. The
    choice is a line after the button, in the look of `whichClass`, or, without
    that, a small menu under it. */
export default function AddToCalendar({
  event,
  className,
  whichClass,
  toLeft = false,
}: {
  event: Entry;
  className: string;
  whichClass?: string;
  /** The menu grows leftwards on wide screens. */
  toLeft?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const whichRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menu = !whichClass;

  // It may open below the window's edge.
  useEffect(() => {
    if (open)
      whichRef.current?.scrollIntoView({
        block: menu ? "nearest" : "end",
        behavior: "smooth",
      });
  }, [open, menu]);

  // A menu closes on a press elsewhere, and on Escape.
  useEffect(() => {
    if (!open || !menu) return;
    const press = ({ target }: PointerEvent) => {
      const inside = [whichRef, buttonRef].some((r) =>
        r.current?.contains(target as Node),
      );
      if (!inside) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", key);
    };
  }, [open, menu]);

  const parts = (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`ink ${className}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        Add to calendar
        <svg
          className={s.arrow}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="m3 5.5 5 5 5-5" strokeWidth="1.8" />
        </svg>
      </button>
      <span ref={whichRef} id={id} className={whichClass} hidden={!open}>
        <a href={googleCalendar(event)} target="_blank" rel="noopener">
          Google Calendar
        </a>
        <a href={`/events/ics/${encodeURIComponent(event.id)}`}>
          Apple or Outlook
        </a>
      </span>
    </>
  );
  return menu ? (
    <span className={`${s.menu} ${toLeft ? s.toLeft : ""}`}>{parts}</span>
  ) : (
    parts
  );
}
