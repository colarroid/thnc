"use client";

import { useActionState, useEffect, useState } from "react";
import { joinUs, type ConnectState } from "@/app/connect";
import { genders, serving, statuses, type Kind } from "@/lib/connect";
import { departments } from "@/lib/events";
import { Field, Pick, Trap, useForm } from "./FormFields";
import f from "./ContactForm.module.css";
import s from "./ConnectForm.module.css";

const EMPTY: ConnectState = {};
const BLANK = {
  name: "",
  phone: "",
  email: "",
  gender: "",
  status: "",
  team: "",
};

const kinds: { value: Kind; label: string }[] = [
  { value: "connect", label: "Join a group" },
  { value: "serve", label: "Serve on a team" },
];
const places = [...serving.map(({ name }) => name), "I’m not sure yet"];

/** The Get Involved page's form: who someone is, to put them in the right
    group, or on a team. */
export default function ConnectForm() {
  const [state, send, pending] = useActionState(joinUs, EMPTY);
  const { values, wrong, set, field, onSubmit, formRef, thanksRef } = useForm(
    state,
    send,
    BLANK,
  );
  const { sent, failed } = state;
  const [kind, setKind] = useState<Kind>("connect");
  // A link to #serve or #connect picks that one.
  useEffect(() => {
    const read = () => {
      const to = kinds.find((k) => `#${k.value}` === window.location.hash);
      if (to) setKind(to.value);
    };
    const raf = requestAnimationFrame(read);
    window.addEventListener("hashchange", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", read);
    };
  }, []);

  if (sent) {
    const { men, women } = departments;
    return (
      <div ref={thanksRef} tabIndex={-1} className={f.thanks}>
        <h3>Thank you, {sent.name}.</h3>
        <p>
          {kind === "serve"
            ? "We’re glad you want to serve. Someone from the team will be in touch soon."
            : `Someone from ${(sent.gender === "Male" ? men : women).name} and our ${
                sent.status === "Married" ? "married" : "singles’"
              } group will be in touch soon.`}
        </p>
      </div>
    );
  }

  const choice = (
    name: "gender" | "status",
    label: string,
    options: readonly string[],
  ) => (
    <fieldset
      role="radiogroup"
      className={s.choice}
      tabIndex={-1}
      aria-required
      aria-invalid={Boolean(wrong(name))}
      aria-describedby={`choice-${name}-error`}
    >
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={values[name] === option}
              onChange={() => set(name, option)}
              required
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <p id={`choice-${name}-error`} className={s.wrong}>
        {wrong(name)}
      </p>
    </fieldset>
  );

  return (
    <form
      ref={formRef}
      className={`${f.form} ${f.light}`}
      aria-labelledby="connect-title"
      noValidate
      action={send}
      onSubmit={onSubmit}
    >
      <fieldset className={`${s.choice} ${s.kind}`}>
        <legend>I’d like to</legend>
        <div>
          {kinds.map(({ value, label }) => (
            <label key={value}>
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={f.fields}>
        <Field name="name" label="Full name" error={wrong("name")} wide>
          <input {...field("name")} autoComplete="name" maxLength={120} />
        </Field>
        <Field name="phone" label="Phone number" error={wrong("phone")}>
          <input
            {...field("phone")}
            type="tel"
            autoComplete="tel"
            maxLength={40}
          />
        </Field>
        <Field name="email" label="Email" error={wrong("email")}>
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
        {choice("gender", "Gender", genders)}
        {choice("status", "Marital status", statuses)}
        {kind === "serve" && (
          <Field
            name="team"
            label="Where would you like to serve? (optional)"
            error={wrong("team")}
            filled={Boolean(values.team)}
            wide
          >
            <Pick
              name="team"
              label="Where would you like to serve?"
              options={places}
              value={values.team}
              onPick={(team) => set("team", team)}
              invalid={Boolean(wrong("team"))}
            />
          </Field>
        )}
      </div>

      <Trap />

      <div role="alert" className={f.failed}>
        {failed && <p>{failed}</p>}
      </div>

      <div className={f.end}>
        <span>We only use your details to get in touch with you.</span>
        <button type="submit" className={`ink ${f.send}`} disabled={pending}>
          {pending ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}
