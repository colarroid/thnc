"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import s from "./Sermons.module.css";

/** Over a sermon, the pointer becomes a round "Watch" label. */
export default function SermonPointer({ children }: { children: ReactNode }) {
  const labelRef = useRef<HTMLSpanElement>(null);

  const follow = (e: PointerEvent) => {
    const label = labelRef.current;
    if (!label || e.pointerType !== "mouse") return;
    label.style.translate = `${e.clientX}px ${e.clientY}px`;
    label.toggleAttribute(
      "data-on",
      Boolean((e.target as Element).closest("[data-sermon]")),
    );
  };

  return (
    <div
      onPointerMove={follow}
      onPointerOver={follow}
      onPointerLeave={() => labelRef.current?.removeAttribute("data-on")}
    >
      {children}
      <span ref={labelRef} className={s.pointer} aria-hidden="true">
        <span>Watch</span>
      </span>
    </div>
  );
}
