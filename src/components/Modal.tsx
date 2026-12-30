"use client";

import type { ReactNode, Ref } from "react";
import s from "./Modal.module.css";

/** The window every pop-up on the site opens in; on phones, a sheet from the
    foot of the screen. Open it with the ref's showModal(), which keeps the
    keyboard inside, closes on Escape and hands the focus back. The round
    button and a click outside close it too. */
export default function Modal({
  ref,
  title,
  className = "",
  onClose,
  children,
  ...rest
}: {
  ref: Ref<HTMLDialogElement>;
  /** The id of its heading. */
  title: string;
  className?: string;
  onClose?: () => void;
  children: ReactNode;
  id?: string;
  "aria-describedby"?: string;
}) {
  return (
    <dialog
      {...rest}
      ref={ref}
      className={`${s.modal} ${className}`}
      aria-labelledby={title}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      onClose={onClose}
    >
      <button
        type="button"
        className={s.close}
        aria-label="Close"
        onClick={(e) => e.currentTarget.closest("dialog")?.close()}
      >
        <svg viewBox="0 0 14 14" stroke="currentColor" aria-hidden="true">
          <path d="m1 1 12 12M13 1 1 13" strokeWidth="1.5" />
        </svg>
      </button>
      <div className={s.scroll}>{children}</div>
    </dialog>
  );
}
