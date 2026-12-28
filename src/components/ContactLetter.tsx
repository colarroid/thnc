"use client";

import { Playfair_Display } from "next/font/google";
import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { sendMessage, type ContactState } from "@/app/contact-us/actions";
import { enquiries } from "@/lib/enquiries";
import { site } from "@/lib/site";
import HeroGlow from "./HeroGlow";
import s from "./ContactLetter.module.css";

const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

const EMPTY: ContactState = {};
const BLANK = { name: "", enquiry: "", subject: "", message: "", email: "" };

/** The Contact page's opening: a message written as a letter, filling in the
    gaps, over the hero's moving background. */
export default function ContactLetter() {
  const sectionRef = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    if (sectionRef.current) watch.observe(sectionRef.current);
    return () => watch.disconnect();
  }, []);

  const phone = site.contact.phones[0];
  return (
    <section
      ref={sectionRef}
      className={s.section}
      aria-labelledby="contact-title"
    >
      <div className={s.glow} aria-hidden="true">
        <div>
          <HeroGlow active={seen} />
        </div>
      </div>

      <h1 id="contact-title" className={`${s.title} ${playfair.className}`}>
        <span>
          <i>We’d love to</i>
        </span>{" "}
        <span>
          <i>hear from you.</i>
        </span>
      </h1>

      <div className={s.body}>
        <p className={s.side} data-reveal="fade">
          Rather talk?{" "}
          <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>Call us instead</a>
        </p>
        <Letter />
      </div>
    </section>
  );
}

function Letter() {
  const [state, send, pending] = useActionState(sendMessage, EMPTY);
  const [values, setValues] = useState(BLANK);
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const { sent, errors = {}, failed } = state;

  // To the first thing to put right, or to the thanks that replace the form.
  useEffect(() => {
    if (state.sent) thanksRef.current?.focus();
    else if (state.errors) {
      const bad = formRef.current?.querySelector<HTMLElement>(
        "[aria-invalid=true]",
      );
      bad?.focus();
    }
  }, [state]);

  if (sent)
    return (
      <div ref={thanksRef} tabIndex={-1} className={s.thanks}>
        <h2 className={playfair.className}>Thank you, {sent.name}.</h2>
        <p>
          We’ve received your message and will reply to you at {sent.email}.
        </p>
      </div>
    );

  const field = (name: keyof typeof BLANK) => ({
    name,
    value: values[name],
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const { value } = e.currentTarget;
      setValues((v) => ({ ...v, [name]: value }));
    },
    required: true,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? "letter-errors" : undefined,
  });

  return (
    <form
      ref={formRef}
      className={s.letter}
      data-reveal-each=""
      aria-label="Send us a message"
      noValidate
      action={send}
      // Sent by hand, so that React doesn't empty the form after an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => send(data));
      }}
    >
      <p>
        Hello, I’m{" "}
        <Gap value={values.name} hint="your name">
          <input
            {...field("name")}
            autoComplete="name"
            maxLength={120}
            placeholder="your name"
            aria-label="Your name"
          />
        </Gap>
      </p>
      <p>
        My type of enquiry is{" "}
        <Gap value={values.enquiry} hint="choose one" kind="pick">
          <Pick
            name="enquiry"
            label="Type of enquiry"
            hint="choose one"
            options={enquiries}
            value={values.enquiry}
            onPick={(enquiry) => setValues((v) => ({ ...v, enquiry }))}
            invalid={Boolean(errors.enquiry)}
          />
        </Gap>
      </p>
      <p>
        The subject is{" "}
        <Gap value={values.subject} hint="your subject">
          <input
            {...field("subject")}
            maxLength={200}
            placeholder="your subject"
            aria-label="Subject"
          />
        </Gap>
      </p>
      <p>
        and I’d like to say
        <Gap value={values.message} hint="how can we help?" kind="tall">
          <textarea
            {...field("message")}
            rows={1}
            maxLength={5000}
            placeholder="how can we help?"
            aria-label="Message"
          />
        </Gap>
      </p>
      <p>
        Reply to me at{" "}
        <Gap value={values.email} hint="your email">
          <input
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            placeholder="your email"
            aria-label="Email address"
          />
        </Gap>
      </p>

      <div className="sr-only" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div id="letter-errors" role="alert" className={s.errors}>
        {[...Object.values(errors), failed].filter(Boolean).map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>

      <div className={s.end}>
        <button type="submit" className={`ink ${s.send}`} disabled={pending}>
          {pending ? "Sending…" : "Send"}
        </button>
        <span>We only use your details to reply to you.</span>
      </div>
    </form>
  );
}

/** The dropdown: a button in the letter, and its list in the site's style.
    Focus stays on the button; the arrow keys move a highlight in the list. */
function Pick({
  name,
  label,
  hint,
  options,
  value,
  onPick,
  invalid,
}: {
  name: string;
  label: string;
  hint: string;
  options: readonly string[];
  value: string;
  onPick: (value: string) => void;
  invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0); // the highlighted option
  const id = useId();

  const show = () => {
    setAt(Math.max(options.indexOf(value), 0));
    setOpen(true);
  };
  const pick = (i: number) => {
    onPick(options[i]);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const last = options.length - 1;
    const letter = options.findIndex((o) =>
      o.toLowerCase().startsWith(e.key.toLowerCase()),
    );
    const to =
      e.key === "ArrowDown"
        ? Math.min(at + 1, last)
        : e.key === "ArrowUp"
          ? Math.max(at - 1, 0)
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : letter;
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) pick(at);
      else show();
    } else if (to >= 0) {
      e.preventDefault();
      if (!open) show();
      if (open || to === letter) setAt(to);
    }
  };

  return (
    <>
      <button
        type="button"
        role="combobox"
        className={value ? "" : s.unset}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        aria-required="true"
        aria-invalid={invalid}
        aria-describedby={invalid ? "letter-errors" : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {value || hint}
        <svg viewBox="0 0 14 8" fill="none" stroke="currentColor">
          <path d="m1 1 6 6 6-6" strokeWidth="1.5" />
        </svg>
      </button>
      <input type="hidden" name={name} value={value} />
      <span
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        className={s.list}
        hidden={!open}
        // Keeps the focus, and so the list, while an option is pressed.
        onMouseDown={(e) => e.preventDefault()}
      >
        {options.map((option, i) => (
          <span
            key={option}
            id={`${id}-${i}`}
            role="option"
            aria-selected={option === value}
            className={i === at ? s.at : ""}
            onMouseMove={() => setAt(i)}
            onClick={() => pick(i)}
          >
            {option}
          </span>
        ))}
      </span>
    </>
  );
}

/** A gap in the letter: as wide (or as tall) as what is written in it. */
function Gap({
  value,
  hint,
  kind,
  children,
}: {
  value: string;
  hint: string;
  kind?: "tall" | "pick";
  children: ReactNode;
}) {
  return (
    <span
      className={`${s.gap} ${kind ? s[kind] : ""}`}
      data-value={(value || hint) + (kind === "tall" ? " " : "")}
    >
      {children}
    </span>
  );
}
