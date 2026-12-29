"use client";

import { useActionState, useEffect, useRef } from "react";
import { joinNewsletter, type NewsletterState } from "@/app/newsletter";
import s from "./Footer.module.css";

const START: NewsletterState = { step: "email" };

/** The footer's newsletter sign-up: an email box and its button in a pill;
    once that is sent, two more for the person's name. */
export default function Newsletter() {
  const [state, join, pending] = useActionState(joinNewsletter, START);
  const { step, typed, error, wrong = [] } = state;
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLParagraphElement>(null);

  // To the box to put right, the first of the new ones, or the thanks.
  useEffect(() => {
    if (state === START) return;
    if (state.step === "done") return thanksRef.current?.focus();
    const form = formRef.current;
    (
      form?.querySelector<HTMLElement>("[aria-invalid=true]") ??
      form?.querySelector<HTMLElement>("[data-box]")
    )?.focus();
  }, [state]);

  if (step === "done")
    return (
      <p ref={thanksRef} tabIndex={-1} className={s.joined}>
        Thank you{typed?.firstName && `, ${typed.firstName}`}. You’re on the
        list for our newsletter.
      </p>
    );

  const box = (name: "email" | "firstName" | "lastName", label: string) => ({
    id: `newsletter-${name}`,
    name,
    "data-box": "",
    "aria-label": label,
    placeholder: label,
    required: true,
    defaultValue: typed?.[name],
    "aria-invalid": wrong.includes(name),
    "aria-describedby": "newsletter-status",
  });

  return (
    <form ref={formRef} action={join} className={s.newsletter} noValidate>
      {step === "email" ? (
        <div className={s.pill}>
          <input
            key="email"
            {...box("email", "Your email")}
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
          />
          <button type="submit" className={`ink ${s.join}`} disabled={pending}>
            {pending ? "Joining…" : "Subscribe"}
          </button>
        </div>
      ) : (
        <div className={s.names}>
          <p id="newsletter-ask">You’re on the list. What’s your name?</p>
          <input type="hidden" name="email" value={typed?.email} />
          <div className={s.pill}>
            <input
              {...box("firstName", "First name")}
              aria-describedby="newsletter-ask newsletter-status"
              autoComplete="given-name"
              maxLength={120}
            />
          </div>
          <div className={s.pill}>
            <input
              {...box("lastName", "Last name")}
              autoComplete="family-name"
              maxLength={120}
            />
            <button
              type="submit"
              className={`ink ${s.join}`}
              disabled={pending}
            >
              {pending ? "Saving…" : "Done"}
            </button>
          </div>
        </div>
      )}
      {/* Off screen: a box only robots fill in. */}
      <div className="sr-only" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p id="newsletter-status" role="status" className={s.problem}>
        {error}
      </p>
    </form>
  );
}
