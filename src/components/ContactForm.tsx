"use client";

import { Playfair_Display } from "next/font/google";
import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage, type ContactState } from "@/app/contact-us/actions";
import { enquiries } from "@/lib/enquiries";
import { site } from "@/lib/site";
import { Field, Pick, Trap, useForm } from "./FormFields";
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
  const { values, wrong, set, field, onSubmit, formRef, thanksRef } = useForm(
    state,
    send,
    BLANK,
  );
  const { sent, failed } = state;

  if (sent)
    return (
      <div ref={thanksRef} tabIndex={-1} className={s.thanks}>
        <h2 className={playfair.className}>Thank you, {sent.name}.</h2>
        <p>
          We’ve received your message and will reply to you at {sent.email}.
        </p>
      </div>
    );

  return (
    <form
      ref={formRef}
      className={s.form}
      data-reveal=""
      aria-labelledby="contact-form-title"
      noValidate
      action={send}
      onSubmit={onSubmit}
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

      <Trap />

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
