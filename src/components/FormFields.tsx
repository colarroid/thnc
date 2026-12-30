"use client";

import { startTransition, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import s from "./ContactForm.module.css";

// What the Contact and Plan Your Visit forms share.

type Answer<Name extends string> = {
  sent?: unknown;
  /** What to put right, by field. */
  errors?: Partial<Record<Name, string>>;
};

/** Holds a form's values, sends them, and brings the focus to the first thing
    to put right, or to the thanks (`thanksRef`) that replace the form. */
export function useForm<Name extends string>(
  state: Answer<Name>,
  send: (data: FormData) => void,
  blank: Record<Name, string>,
) {
  const [values, setValues] = useState(blank);
  const [edited, setEdited] = useState<Name[]>([]); // since the last send
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.sent) thanksRef.current?.focus();
    else if (state.errors) {
      const bad = formRef.current?.querySelector<HTMLElement>(
        "[aria-invalid=true]",
      );
      bad?.focus();
    }
  }, [state]);

  // What is wrong with a field, until they start putting it right.
  const wrong = (name: Name) =>
    edited.includes(name) ? undefined : state.errors?.[name];
  const set = (name: Name, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setEdited((e) => (e.includes(name) ? e : [...e, name]));
  };
  const field = (name: Name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(name, e.currentTarget.value),
    required: true,
    placeholder: " ", // unseen: tells the CSS when the box is empty
    "aria-invalid": Boolean(wrong(name)),
    "aria-describedby": `field-${name}-error`,
  });
  // Sent by hand, so that React doesn't empty the form after an error.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setEdited([]);
    startTransition(() => send(data));
  };

  return { values, wrong, set, field, onSubmit, formRef, thanksRef };
}

/** What tells people from robots (submissions.ts): a box people can't see, and
    how long the form was open, added as it is sent. */
export function Trap() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = ref.current?.form;
    const opened = performance.now();
    const add = (e: FormDataEvent) =>
      e.formData.set("took", String(Math.round(performance.now() - opened)));
    form?.addEventListener("formdata", add);
    return () => form?.removeEventListener("formdata", add);
  }, []);
  return (
    <div className="sr-only" aria-hidden="true">
      <label>
        Leave this empty
        <input ref={ref} name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

/** A box with its label resting in it. The label moves up out of the way once
    the box is in use or filled in, and a line draws itself underneath. */
export function Field({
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
      <label htmlFor={`field-${name}`}>{label}</label>
      {children}
      <span className={s.line} />
      <div className={s.error} data-open={error ? "" : undefined}>
        <p id={`field-${name}-error`}>{last}</p>
      </div>
    </div>
  );
}

/** The dropdown: a button like the other boxes, and its list.
    Focus stays on the button; the arrow keys move a highlight in the list. */
export function Pick({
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
  /** Left out where it is not a question on a form. */
  invalid?: boolean;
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
        id={`field-${name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        aria-required={invalid !== undefined || undefined}
        aria-invalid={invalid}
        aria-describedby={
          invalid === undefined ? undefined : `field-${name}-error`
        }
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
