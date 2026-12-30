"use client";

import { useRef } from "react";
import h from "./Hero.module.css";
import { Chevron } from "./heroButton";
import Modal from "./Modal";
import s from "./PayOnline.module.css";

/** The Give page's "Pay Online" button. Until online payment is set up, it
    opens a small window that says so and points to the bank accounts. */
export default function PayOnline() {
  const ref = useRef<HTMLDialogElement>(null);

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

      <Modal
        ref={ref}
        title="pay-title"
        aria-describedby="pay-text"
        className={s.modal}
      >
        <div className={s.card}>
          <h2 id="pay-title" className={s.title}>
            Coming soon
          </h2>
          <p id="pay-text" className={s.text}>
            We&rsquo;re setting up online payment. For now, you can give by bank
            transfer.
          </p>
          <a
            className={`ink ${s.button}`}
            href="#accounts"
            onClick={() => ref.current?.close()}
          >
            See Bank Accounts <Chevron />
          </a>
        </div>
      </Modal>
    </>
  );
}
