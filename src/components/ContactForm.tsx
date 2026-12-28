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
import s from "./ContactForm.module.css";

const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

const EMPTY: ContactState = {};
const BLANK = { name: "", enquiry: "", subject: "", message: "", email: "" };

/** The Contact page's opening: the title and a form to write to us with,
    over the hero's moving background. */
export default function ContactForm() {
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
        <Form />
      </div>
    </section>
  );
}

function Form() {
  const [state, send, pending] = useActionState(sendMessage, EMPTY);
  const [values, setValues] = useState(BLANK);
  const [edited, setEdited] = useState<string[]>([]); // since the last send
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const { sent, failed } = state;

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

  // What is wrong with a field, until they start putting it right.
  const wrong = (name: keyof typeof BLANK) =>
    edited.includes(name) ? undefined : state.errors?.[name];
  const set = (name: keyof typeof BLANK, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setEdited((e) => (e.includes(name) ? e : [...e, name]));
  };
  const field = (name: keyof typeof BLANK) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(name, e.currentTarget.value),
    required: true,
    placeholder: " ", // unseen: tells the CSS when the box is empty
    "aria-invalid": Boolean(wrong(name)),
    "aria-describedby": `contact-${name}-error`,
  });

  return (
    <form
      ref={formRef}
      className={s.form}
      data-reveal=""
      aria-labelledby="contact-form-title"
      noValidate
      action={send}
      // Sent by hand, so that React doesn't empty the form after an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setEdited([]);
        startTransition(() => send(data));
      }}
    >
      <h2 id="contact-form-title">Send us a message</h2>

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
          name="enquiry"
          label="Type of enquiry"
          error={wrong("enquiry")}
          filled={Boolean(values.enquiry)}
        >
          <Pick
            name="enquiry"
            label="Type of enquiry"
            options={enquiries}
            value={values.enquiry}
            onPick={(enquiry) => set("enquiry", enquiry)}
            invalid={Boolean(wrong("enquiry"))}
          />
        </Field>
        <Field name="subject" label="Subject" error={wrong("subject")}>
          <input {...field("subject")} maxLength={200} />
        </Field>
        <Field name="message" label="Message" error={wrong("message")} wide>
          <textarea {...field("message")} maxLength={5000} />
        </Field>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div role="alert" className={s.failed}>
        {failed && <p>{failed}</p>}
      </div>

      <div className={s.end}>
        <span>We only use your details to reply to you.</span>
        <button type="submit" className={`ink ${s.send}`} disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}

/** A box with its label resting in it. The label moves up out of the way once
    the box is in use or filled in, and a line draws itself underneath. */
function Field({
  name,
  label,
  error,
  filled,
  wide,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  /** For the dropdown; the others are read by the CSS. */
  filled?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  // Kept while the message slides shut.
  const [last, setLast] = useState(error);
  if (error && error !== last) setLast(error);

  return (
    <div
      className={`${s.field} ${wide ? s.wide : ""}`}
      data-filled={filled || undefined}
    >
      <label htmlFor={`contact-${name}`}>{label}</label>
      {children}
      <span className={s.line} />
      <div className={s.error} data-open={error ? "" : undefined}>
        <p id={`contact-${name}-error`}>{last}</p>
      </div>
    </div>
  );
}

/** The dropdown: a button like the other boxes, and its list.
    Focus stays on the button; the arrow keys move a highlight in the list. */
function Pick({
  name,
  label,
  options,
  value,
  onPick,
  invalid,
}: {
  name: string;
  label: string;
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
        id={`contact-${name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        aria-required="true"
        aria-invalid={invalid}
        aria-describedby={`contact-${name}-error`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {value}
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
        data-open={open || undefined}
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
