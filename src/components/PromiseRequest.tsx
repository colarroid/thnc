"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import {
  requestForSomeone,
  requestPromise,
  type PromiseState,
} from "@/app/promise-of-the-year/actions";
import type { Requested, Scripture } from "@/lib/promiseStore";
import { Chevron } from "./heroButton";
import Modal from "./Modal";
import s from "./PromiseRequest.module.css";

const EMPTY: PromiseState = {};

/** What the window shows: the form for your own, the one for someone else,
    every promise you requested, or one of those. */
type View = "mine" | "someone" | "all" | Requested;

/** Who has put in their email, and their promises: their own first. */
type Me = { email: string; all: Requested[] };

const OpenRequest = createContext<() => void>(() => {});

/** Holds the request window, opened by any RequestButton inside it. */
export function PromiseRequest({
  year,
  children,
}: {
  year: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View>("mine");
  const [me, setMe] = useState<Me | null>(null);
  // Counts the steps, so that each form starts out empty.
  const [step, setStep] = useState(0);
  const show = (next: View) => {
    setView(next);
    setStep((n) => n + 1);
  };
  return (
    <OpenRequest
      value={() => {
        // Back in the same visit: to what they have.
        flushSync(() => show(me ? "all" : "mine"));
        ref.current?.showModal();
        // Straight to typing; but not on a phone, where the keyboard would
        // cover what the window says.
        if (matchMedia("(hover: hover)").matches)
          // (By name: React puts hidden fields of its own first.)
          ref.current
            ?.querySelector<HTMLInputElement>("input[name=email]")
            ?.focus();
      }}
    >
      {children}
      <Modal ref={ref} title="request-title" className={s.modal}>
        <Request
          key={step}
          year={year}
          view={view}
          show={show}
          me={me}
          setMe={setMe}
        />
      </Modal>
    </OpenRequest>
  );
}

export function RequestButton({ className }: { className?: string }) {
  const open = useContext(OpenRequest);
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={open}
    >
      Pick Your Promise
    </button>
  );
}

/**
 * Request a promise with an email address (each email keeps its own promise
 * for the year), then request one for someone else, by their name or their
 * email address. One step shows at a time, beside the year's picture.
 */
function Request({
  year,
  view,
  show,
  me,
  setMe,
}: {
  year: number;
  view: View;
  show: (next: View) => void;
  me: Me | null;
  setMe: (me: Me) => void;
}) {
  const all = me?.all ?? [];
  const list = (
    <button
      type="button"
      className={`${s.link} ${s.back}`}
      onClick={() => show("all")}
    >
      <Chevron /> All promises ({all.length})
    </button>
  );
  const someone = (
    <button type="button" className={s.link} onClick={() => show("someone")}>
      {all.some((r) => r.who)
        ? "Request for someone else"
        : "Request for someone"}{" "}
      <Chevron />
    </button>
  );
  const onward = (
    <>
      {list}
      {someone}
    </>
  );

  return (
    <div className={s.inner}>
      <div className={s.art} aria-hidden="true">
        <Image
          src="/images/promise/field-tall.webp"
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 45vw"
        />
      </div>
      {me && view === "all" ? (
        <All year={year} me={me} show={show} />
      ) : me && view === "someone" ? (
        <ForSomeone
          year={year}
          asker={me.email}
          back={list}
          onward={onward}
          onGiven={(others) => setMe({ ...me, all: [me.all[0], ...others] })}
        />
      ) : typeof view === "object" ? (
        <Card
          promise={view.promise}
          heading={
            view.who
              ? `A promise for ${view.who} in ${year}`
              : `Your promise for ${year}`
          }
        >
          {onward}
        </Card>
      ) : (
        <Mine
          year={year}
          back={me && list}
          onward={onward}
          onGiven={(email, all) => {
            setMe({ email, all });
            // They have been here before: all of it at once.
            if (all.length > 1) show("all");
          }}
        />
      )}
    </div>
  );
}

/** Every promise this email requested, at a glance. */
function All({
  year,
  me: { email, all },
  show,
}: {
  year: number;
  me: Me;
  show: (next: View) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // From another step; not as the window opens.
  useEffect(() => {
    if (heading.current?.closest("dialog")?.open) heading.current.focus();
  }, []);

  return (
    <div className={s.step}>
      <h2 id="request-title" className={s.title} ref={heading} tabIndex={-1}>
        {all.length === 1 ? "Your promise" : "Your promises"}
      </h2>
      <p className={s.note}>
        {all.length === 1
          ? `The one you’ve requested for ${year}.`
          : `All ${all.length} you’ve requested for ${year}.`}{" "}
        Enter your email on any device to see {all.length === 1 ? "it" : "them"}{" "}
        again.
      </p>
      <ul className={s.all}>
        {all.map((one) => (
          <li key={one.key}>
            <button type="button" onClick={() => show(one)}>
              <span className={s.who}>
                {one.who ?? "You"}
                {!one.who && <small>{email}</small>}
              </span>
              <span className={s.which}>{one.promise.reference}</span>
              <span className={s.start}>{one.promise.text}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={`ink ${s.button}`}
        onClick={() => show("someone")}
      >
        {all.some((r) => r.who)
          ? "Request for someone else"
          : "Request for someone"}
      </button>
      <div className={s.onward}>
        <button type="button" className={s.link} onClick={() => show("mine")}>
          Use another email <Chevron />
        </button>
      </div>
    </div>
  );
}

function Mine({
  year,
  back,
  onward,
  onGiven,
}: {
  year: number;
  back: ReactNode;
  onward: ReactNode;
  onGiven: (email: string, all: Requested[]) => void;
}) {
  const [state, ask, pending] = useActionState(
    async (last: PromiseState, formData: FormData) => {
      const next = await requestPromise(last, formData);
      if (next.promise)
        onGiven(next.email ?? "", [
          { key: "me", promise: next.promise },
          ...(next.others ?? []),
        ]);
      return next;
    },
    EMPTY,
  );
  if (state.promise)
    return (
      <Card
        promise={state.promise}
        heading={
          state.returning
            ? `This is still your promise for ${year}`
            : `Your promise for ${year}`
        }
      >
        {onward}
      </Card>
    );
  return (
    <div className={s.step}>
      {back}
      <h2 id="request-title" className={s.title}>
        Pick your promise
      </h2>
      <p className={s.note}>
        Receive a promise from God&rsquo;s word to hold on to through {year}.
      </p>
      <MyForm action={ask} pending={pending} state={state} />
    </div>
  );
}

function MyForm({
  action,
  pending,
  state,
}: {
  action: (formData: FormData) => void;
  pending: boolean;
  state: PromiseState;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Back into the box on an error.
  useEffect(() => {
    if (state.error) inputRef.current?.focus();
  }, [state]);

  return (
    <form action={action} className={s.form} noValidate>
      <label htmlFor="my-email">Email address</label>
      <input
        ref={inputRef}
        id="my-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={254}
        required
        defaultValue={state.email}
        aria-invalid={Boolean(state.error)}
        aria-describedby="my-email-help"
      />
      <p
        id="my-email-help"
        role={state.error ? "alert" : undefined}
        className={state.error ? s.error : s.hint}
      >
        {state.error ??
          "Been here before? Your email brings back every promise you’ve requested."}
      </p>
      <Send pending={pending}>Pick Your Promise</Send>
    </form>
  );
}

function ForSomeone({
  year,
  asker,
  back,
  onward,
  onGiven,
}: {
  year: number;
  asker: string;
  back: ReactNode;
  onward: ReactNode;
  onGiven: (others: Requested[]) => void;
}) {
  const [state, ask, pending] = useActionState(
    async (last: PromiseState, formData: FormData) => {
      formData.set("asker", asker);
      const next = await requestForSomeone(last, formData);
      if (next.others) onGiven(next.others);
      return next;
    },
    EMPTY,
  );
  if (state.promise) {
    const who = state.name || state.email;
    return (
      <Card
        promise={state.promise}
        heading={
          state.returning
            ? `The promise for ${who} in ${year}, already given`
            : `A promise for ${who} in ${year}`
        }
      >
        {onward}
      </Card>
    );
  }
  return (
    <div className={s.step}>
      {back}
      <h2 id="request-title" className={s.title}>
        Request for someone
      </h2>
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
      <label htmlFor="their-name">Their name</label>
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
      />
      <label htmlFor="their-email">Or their email address</label>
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
      />
      <p
        id="their-help"
        role={state.error ? "alert" : undefined}
        className={state.error ? s.error : s.hint}
      >
        {state.error ??
          "Fill in at least one. With their email, this promise becomes theirs for the year. We won’t send them anything, so share it with them yourself."}
      </p>
      <Send pending={pending}>Request for them</Send>
    </form>
  );
}

function Send({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button
      type="submit"
      className={`ink ${s.button}`}
      disabled={pending}
      data-pending={pending || undefined}
    >
      {pending ? "Requesting…" : children}
    </button>
  );
}

/** A promise, its words coming in one after another. `children`: where to go
    from here. */
function Card({
  promise,
  heading,
  children,
}: {
  promise: Scripture;
  heading: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const { reference, text } = promise;
  const words = text.split(" ");

  // The form it replaces is gone, so carry the reader to the promise.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.parentElement?.parentElement?.scrollTo(0, 0);
  }, []);

  const quote = `“${text}” ${reference} (KJV)`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(quote);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };
  // The phone's own list of apps; or WhatsApp, where there is none.
  const share = async () => {
    const message = `${quote}\n\nPick your promise: ${location.origin}${location.pathname}`;
    if (navigator.share)
      await navigator.share({ text: message }).catch(() => {});
    else
      window.open(
        `https://wa.me/?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener",
      );
  };

  return (
    <article
      ref={ref}
      tabIndex={-1}
      className={`${s.step} ${s.given}`}
      aria-labelledby="request-title"
    >
      <h2 id="request-title" className={s.cardHead}>
        {heading}
      </h2>
      <blockquote
        data-long={
          text.length > 420
            ? "3"
            : text.length > 220
              ? "2"
              : text.length > 110
                ? "1"
                : undefined
        }
      >
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {words.map((word, i) => (
            <span
              key={i}
              // However long, all of it is in within two seconds.
              style={
                {
                  "--wait": `${Math.round((i * Math.min(60, 1800 / words.length)) | 0)}ms`,
                } as CSSProperties
              }
            >
              {word}{" "}
            </span>
          ))}
        </span>
      </blockquote>
      <p className={s.reference}>{reference}</p>
      <div className={s.actions}>
        <button type="button" className={`ink ${s.button}`} onClick={share}>
          Share promise
        </button>
        <button
          type="button"
          className={`ink ${s.button} ${s.outline}`}
          onClick={copy}
        >
          <span aria-live="polite">
            {copied === "yes"
              ? "Copied"
              : copied === "no"
                ? "Couldn’t copy"
                : "Copy promise"}
          </span>
        </button>
      </div>
      <div className={s.onward}>{children}</div>
    </article>
  );
}
