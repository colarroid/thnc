"use client";

import { useRef } from "react";
import h from "./Hero.module.css";
import { Chevron } from "./heroButton";
import s from "./PayOnline.module.css";

/** The Give page's "Pay Online" button. Until online payment is set up, it
    opens a small window that says so and points to the bank accounts. */
export default function PayOnline() {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        className={`ink ${h.button} ${h.solid}`}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        Pay Online <Chevron />
      </button>

      {/* showModal keeps the keyboard inside, closes on Escape, and hands
          focus back to the button. A click outside the card closes it too. */}
      <dialog
        ref={ref}
        className={s.modal}
        aria-labelledby="pay-title"
        aria-describedby="pay-text"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className={s.card}>
          <button type="button" className={s.close} onClick={close}>
            Close
          </button>
          <h2 id="pay-title" className={s.title}>
            Coming soon
          </h2>
          <p id="pay-text" className={s.text}>
            We&rsquo;re setting up online payment. For now, you can give by bank
            transfer.
          </p>
          <a className={`ink ${s.button}`} href="#accounts" onClick={close}>
            See Bank Accounts <Chevron />
          </a>
        </div>
      </dialog>
    </>
  );
}
