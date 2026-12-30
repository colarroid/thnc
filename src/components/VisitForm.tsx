"use client";

import { useActionState, useSyncExternalStore } from "react";
import { planVisit, type VisitState } from "@/app/plan-your-visit/actions";
import { parties } from "@/lib/parties";
import { visitDays, type ChurchEvent } from "@/lib/events";
import { Field, Pick, Trap, useForm } from "./FormFields";
import s from "./ContactForm.module.css";

const EMPTY: VisitState = {};
const BLANK = {
  name: "",
  email: "",
  phone: "",
  day: "",
  party: "",
  message: "",
};

// The days depend on today's date, so only the browser knows them. As one
// string, it stays the same until they change.
const never = () => () => {};
const days = (events: ChurchEvent[]) =>
  visitDays(events, Date.now())
    .map((d) => d.label)
    .join("|");

/** The Plan Your Visit page's form, to say you are coming on a Sunday or to
    one of the `events`. */
export default function VisitForm({ events }: { events: ChurchEvent[] }) {
  const [state, send, pending] = useActionState(planVisit, EMPTY);
  const { values, wrong, set, field, onSubmit, formRef, thanksRef } = useForm(
    state,
    send,
    BLANK,
  );
  const options = useSyncExternalStore(
    never,
    () => days(events),
    () => "",
  ).split("|");
  const { sent, failed } = state;

  if (sent)
    return (
      <div ref={thanksRef} tabIndex={-1} className={s.thanks}>
        <h3>Thank you, {sent.name}.</h3>
        <p>We’ll look out for you on {sent.day}. See you there!</p>
      </div>
    );

  return (
    <form
      ref={formRef}
      className={`${s.form} ${s.light}`}
      aria-labelledby="coming-title"
      noValidate
      action={send}
      onSubmit={onSubmit}
    >
      <div className={s.fields}>
        <Field name="name" label="Your name" error={wrong("name")}>
          <input {...field("name")} autoComplete="name" maxLength={120} />
        </Field>
        <Field name="email" label="Your email" error={wrong("email")}>
          <input
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
          />
        </Field>
        <Field
          name="day"
          label="When are you coming?"
          error={wrong("day")}
          filled={Boolean(values.day)}
        >
          <Pick
            name="day"
            label="When are you coming?"
            options={options}
            value={values.day}
            onPick={(day) => set("day", day)}
            invalid={Boolean(wrong("day"))}
          />
        </Field>
        <Field
          name="party"
          label="Who’s coming?"
          error={wrong("party")}
          filled={Boolean(values.party)}
        >
          <Pick
            name="party"
            label="Who’s coming?"
            options={parties}
            value={values.party}
            onPick={(party) => set("party", party)}
            invalid={Boolean(wrong("party"))}
          />
        </Field>
        <Field
          name="phone"
          label="Phone number (optional)"
          error={wrong("phone")}
          wide
        >
          <input
            {...field("phone")}
            required={false}
            type="tel"
            autoComplete="tel"
            maxLength={40}
          />
        </Field>
        <Field
          name="message"
          label="Anything we should know? (optional)"
          error={wrong("message")}
          wide
        >
          <textarea {...field("message")} required={false} maxLength={2000} />
        </Field>
      </div>

      <Trap />

      <div role="alert" className={s.failed}>
        {failed && <p>{failed}</p>}
      </div>

      <div className={s.end}>
        <span>We only use your details to welcome you.</span>
        <button type="submit" className={`ink ${s.send}`} disabled={pending}>
          {pending ? "Sending…" : "I’m coming"}
        </button>
      </div>
    </form>
  );
}
