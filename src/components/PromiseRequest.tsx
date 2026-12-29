"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  requestForSomeone,
  requestPromise,
  type PromiseState,
} from "@/app/promise-of-the-year/actions";
import s from "./PromiseRequest.module.css";

const EMPTY: PromiseState = {};

const OpenRequest = createContext<() => void>(() => {});

/** Holds the full-screen request, opened by any RequestButton inside it. */
export function PromiseRequest({
  year,
  children,
}: {
  year: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // showModal keeps the keyboard inside, closes on Escape, and hands focus
  // back to the button that opened it.
  useEffect(() => {
    document.documentElement.classList.toggle(s.locked, open);
    return () => document.documentElement.classList.remove(s.locked);
  }, [open]);

  return (
    <OpenRequest
      value={() => {
        ref.current?.showModal();
        // (By name: React puts hidden fields of its own first.)
        ref.current
          ?.querySelector<HTMLInputElement>("input[name=email]")
          ?.focus();
        setOpen(true);
      }}
    >
      {children}
      <dialog
        ref={ref}
        className={s.modal}
        aria-labelledby="request-title"
        onClose={() => setOpen(false)}
      >
        <button
          type="button"
          className={s.close}
          onClick={() => ref.current?.close()}
        >
          Close
        </button>
        <Request year={year} />
      </dialog>
    </OpenRequest>
  );
}

export function RequestButton({ className }: { className?: string }) {
  const open = useContext(OpenRequest);
  return (
    <button type="button" className={className} onClick={open}>
      Pick Your Promise
    </button>
  );
}

/**
 * Request a promise with an email address (each email keeps its own promise
 * for the year), then request one for someone else, by their name or their
 * email address.
 */
function Request({ year }: { year: number }) {
  const [mine, askMine, minePending] = useActionState(requestPromise, EMPTY);
  // Which "someone else" request this is; 0 until the button is pressed.
  const [someone, setSomeone] = useState(0);

  return (
    <div className={s.inner}>
      <div>
        <h2 id="request-title" className={s.title}>
          {mine.promise ? `Your promise for ${year}` : "Pick your promise"}
        </h2>
        <p className={s.note}>
          Receive a promise from God&rsquo;s word to hold on to through {year}.
        </p>
      </div>

      <div>
        {mine.promise ? (
          <>
            <Card
              state={mine}
              label={`Your promise for ${year}`}
              heading={
                mine.returning
                  ? `This is still your promise for ${year}`
                  : undefined
              }
            />
            {someone === 0 ? (
              <button
                type="button"
                className={`ink ${s.button}`}
                onClick={() => setSomeone(1)}
              >
                Request for someone
              </button>
            ) : (
              <ForSomeone
                key={someone}
                year={year}
                onAnother={() => setSomeone((n) => n + 1)}
              />
            )}
          </>
        ) : (
          <EmailForm
            id="my-email"
            action={askMine}
            pending={minePending}
            state={mine}
            label="Email address"
            autoComplete="email"
            submit="Pick Your Promise"
            required
          />
        )}
      </div>
    </div>
  );
}

function ForSomeone({
  year,
  onAnother,
}: {
  year: number;
  onAnother: () => void;
}) {
  const [state, ask, pending] = useActionState(requestForSomeone, EMPTY);
  if (state.promise) {
    const who = state.name || state.email;
    return (
      <div className={s.someone}>
        <Card
          state={state}
          heading={
            state.returning
              ? `The promise for ${who} in ${year}, already given`
              : `A promise for ${who} in ${year}`
          }
        />
        <button type="button" className={`ink ${s.button}`} onClick={onAnother}>
          Request for someone else
        </button>
      </div>
    );
  }
  return (
    <div className={s.someone}>
      <h3 className={s.subtitle}>Request for someone</h3>
      <TheirForm action={ask} pending={pending} state={state} />
    </div>
  );
}

/** Their name or their email address: either will do. */
function TheirForm({
  action,
  pending,
  state,
}: {
  action: (formData: FormData) => void;
  pending: boolean;
  state: PromiseState;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  // Something was typed for the email, so that is what an error is about.
  const badEmail = Boolean(state.error && state.email);
  const neither = Boolean(state.error && !state.email && !state.name);
  useEffect(() => {
    (badEmail ? emailRef : nameRef).current?.focus();
  }, [badEmail, state]);

  return (
    <form action={action} className={s.form} noValidate>
      <div className={s.pair}>
        <div>
          <label htmlFor="their-name" className={s.fieldLabel}>
            Their name
          </label>
          <input
            ref={nameRef}
            id="their-name"
            name="name"
            type="text"
            autoComplete="off"
            maxLength={80}
            defaultValue={state.name}
            aria-invalid={neither}
            aria-describedby="their-help"
            className={s.input}
          />
        </div>
        <div>
          <label htmlFor="their-email" className={s.fieldLabel}>
            Or their email address
          </label>
          <input
            ref={emailRef}
            id="their-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            defaultValue={state.email}
            aria-invalid={badEmail || neither}
            aria-describedby="their-help"
            className={s.input}
          />
        </div>
      </div>
      <p
        id="their-help"
        role={state.error ? "alert" : undefined}
        className={state.error ? s.error : s.hint}
      >
        {state.error ??
          "Fill in at least one. With their email, this promise becomes theirs for the year. We won’t send them anything, so copy it and share it yourself."}
      </p>
      <button
        type="submit"
        className={`ink ${s.button} ${s.send}`}
        disabled={pending}
      >
        {pending ? "Requesting…" : "Request for them"}
      </button>
    </form>
  );
}

function EmailForm({
  id,
  action,
  pending,
  state,
  label,
  autoComplete,
  submit,
  required = false,
}: {
  id: string;
  action: (formData: FormData) => void;
  pending: boolean;
  state: PromiseState;
  label: string;
  autoComplete: string;
  submit: string;
  required?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Back into the box on an error.
  useEffect(() => {
    if (state.error) inputRef.current?.focus();
  }, [state]);

  return (
    <form action={action} className={s.form} noValidate>
      <label htmlFor={id} className={s.fieldLabel}>
        {label}
      </label>
      <div className={s.row}>
        <input
          ref={inputRef}
          id={id}
          name="email"
          type="email"
          inputMode="email"
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required={required}
          defaultValue={state.email}
          aria-invalid={Boolean(state.error)}
          aria-describedby={`${id}-help`}
          className={s.input}
        />
        <button type="submit" className={`ink ${s.button}`} disabled={pending}>
          {pending ? "Requesting…" : submit}
        </button>
      </div>
      <p id={`${id}-help`} className={state.error ? s.error : s.hint}>
        {state.error}
      </p>
    </form>
  );
}

function Card({
  state,
  heading,
  label = heading,
}: {
  state: PromiseState;
  /** Shown on the card, when the page title doesn't already say it. */
  heading?: string;
  label?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const { reference, text } = state.promise!;

  // The form it replaces is gone, so carry the reader to the promise.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, [state.at]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`“${text}” ${reference} (KJV)`);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };

  return (
    <article ref={ref} tabIndex={-1} className={s.card} aria-label={label}>
      {heading && <p className={s.cardHead}>{heading}</p>}
      <blockquote className={text.length > 260 ? s.long : ""}>
        {text}
      </blockquote>
      <div className={s.cardFoot}>
        <p>{reference}</p>
        <button type="button" className={s.copy} onClick={copy}>
          <span aria-live="polite">
            {copied === "yes"
              ? "Copied"
              : copied === "no"
                ? "Couldn’t copy"
                : "Copy promise"}
          </span>
        </button>
      </div>
    </article>
  );
}
