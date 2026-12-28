"use client";

import { Playfair_Display } from "next/font/google";
import {
  startTransition,
  useActionState,
  useEffect,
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
const BLANK = { name: "", subject: "", message: "", email: "" };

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
        <p className={s.side}>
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
      (bad?.querySelector("input") ?? bad)?.focus();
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
      <div
        className={s.line}
        role="radiogroup"
        aria-required="true"
        aria-invalid={Boolean(errors.enquiry)}
        aria-labelledby="enquiry-label"
        aria-describedby={errors.enquiry ? "letter-errors" : undefined}
      >
        <span id="enquiry-label">My type of enquiry is</span>{" "}
        {enquiries.map((type) => (
          <label key={type} className={s.choice}>
            <input type="radio" name="enquiry" value={type} required />
            <span>{type}</span>
          </label>
        ))}
      </div>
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
        <Gap value={values.message} hint="how can we help?" tall>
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
        <button type="submit" className={s.send} disabled={pending}>
          {pending ? "Sending…" : "Send"}
        </button>
        <span>We only use your details to reply to you.</span>
      </div>
    </form>
  );
}

/** A gap in the letter: as wide (or as tall) as what is written in it. */
function Gap({
  value,
  hint,
  tall = false,
  children,
}: {
  value: string;
  hint: string;
  tall?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={`${s.gap} ${tall ? s.tall : ""}`}
      data-value={(value || hint) + (tall ? " " : "")}
    >
      {children}
    </span>
  );
}
