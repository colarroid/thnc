"use client";

import { useRef, type ReactNode } from "react";
import RowArrows from "./RowArrows";
import SermonPointer from "./SermonPointer";
import s from "./Sermons.module.css";

/** The sermons in a row that slides sideways, with the text and link
    (`children`) and the arrows above it. */
export default function SermonRow({
  items,
  children,
}: {
  items: ReactNode;
  children: ReactNode;
}) {
  const rowRef = useRef<HTMLOListElement>(null);
  return (
    <>
      <div className={s.head}>
        {children}
        <RowArrows rowRef={rowRef} what="sermons" />
      </div>
      <SermonPointer>
        <ol
          ref={rowRef}
          className={s.list}
          tabIndex={0}
          aria-labelledby="sermons-title"
        >
          {items}
        </ol>
      </SermonPointer>
    </>
  );
}
