"use client";

import { useActionState, useEffect, useRef } from "react";
import { joinNewsletter, type NewsletterState } from "@/app/newsletter";
import s from "./Footer.module.css";

const EMPTY: NewsletterState = {};

/** The footer's newsletter sign-up: one email box and its button in a pill. */
export default function Newsletter() {
  const [state, join, pending] = useActionState(joinNewsletter, EMPTY);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.error) inputRef.current?.focus();
  }, [state]);

  return (
    <form action={join} className={s.newsletter} noValidate>
      {!state.joined && (
        <div className={s.pill}>
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            ref={inputRef}
            id="newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            required
            placeholder="Your email"
            defaultValue={state.email}
            aria-invalid={Boolean(state.error)}
            aria-describedby="newsletter-status"
          />
          <button type="submit" className={`ink ${s.join}`} disabled={pending}>
            {pending ? "Joining…" : "Subscribe"}
          </button>
        </div>
      )}
      {/* Off screen: a box only robots fill in. */}
      <div className="sr-only" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p
        id="newsletter-status"
        role="status"
        className={state.joined ? s.joined : s.problem}
      >
        {state.joined
          ? "Thank you. You’re on the list for our newsletter."
          : state.error}
      </p>
    </form>
  );
}
