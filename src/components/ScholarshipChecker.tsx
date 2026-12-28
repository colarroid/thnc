"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { scholarship } from "@/lib/scholarship";

const ID = "scholarship-checker";

/** Opens the eligibility checker from anywhere on the page. */
export function CheckButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      {...props}
      onClick={() =>
        (document.getElementById(ID) as HTMLDialogElement | null)?.showModal()
      }
    />
  );
}

const YES_NO = ["Yes", "No"];
const QUESTIONS = [
  {
    ask: "Which describes you in the 2026/2027 session?",
    options: [
      "100L at the University of Lagos",
      "200L Direct Entry at the University of Lagos",
      "200L at the College of Medicine (Idi-Araba)",
      "Neither",
    ],
    ends: "Neither",
  },
  {
    ask: "Are you registered for the 2026/2027 session?",
    options: YES_NO,
    ends: "No",
  },
  {
    ask: "Are you a Christian? Are you born again?",
    options: YES_NO,
    ends: "No",
  },
  {
    ask: "Are you open to mentorship and discipleship?",
    options: YES_NO,
    ends: "No",
  },
];

/** Four quick questions, answered on the spot. Nothing is saved or sent. */
export default function ScholarshipChecker() {
  const dialog = useRef<HTMLDialogElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const no = QUESTIONS.some((q, i) => answers[i] === q.ends);
  const yes = !no && QUESTIONS.every((_, i) => answers[i]);

  useEffect(() => {
    if (no || yes) result.current?.scrollIntoView({ block: "nearest" });
  }, [no, yes]);

  return (
    <dialog
      ref={dialog}
      id={ID}
      className="sch-checker"
      aria-labelledby={`${ID}-title`}
      onClose={() => setAnswers({})}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <div className="sch-checker__head">
        <h2 id={`${ID}-title`}>Check if you qualify</h2>
        <button
          type="button"
          className="sch-checker__close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </div>
      <div className="sch-checker__body">
        <p>Four quick questions. Nothing you tick here is saved or sent.</p>
        {QUESTIONS.map((q, i) => (
          <fieldset key={q.ask}>
            <legend>{q.ask}</legend>
            <div
              className={`sch-choices ${q.options === YES_NO ? "sch-choices--inline" : ""}`}
            >
              {q.options.map((option, j) => (
                <div key={option} className="sch-choice">
                  <input
                    type="radio"
                    name={`check-${i}`}
                    id={`check-${i}-${j}`}
                    checked={answers[i] === option}
                    onChange={() => setAnswers({ ...answers, [i]: option })}
                  />
                  <label htmlFor={`check-${i}-${j}`}>{option}</label>
                </div>
              ))}
            </div>
          </fieldset>
        ))}
        <div ref={result} aria-live="polite">
          {no && (
            <div className="sch-result sch-result--no">
              <h3>Not this year</h3>
              <p>
                Thank you for your interest. Based on your answers, you are not
                eligible for this year’s scholarship.
              </p>
            </div>
          )}
          {yes && (
            <div className="sch-result sch-result--yes">
              <h3>
                {scholarship.open ? "You can apply" : "You meet the conditions"}
              </h3>
              {scholarship.open ? (
                <>
                  <p>
                    Based on your answers, you can apply for The Hope Nation
                    Church Scholarship.
                  </p>
                  <a
                    className="ink sch-btn sch-btn--primary"
                    href={scholarship.form}
                  >
                    Apply now
                  </a>
                </>
              ) : (
                <p>
                  Based on your answers, you qualify for The Hope Nation Church
                  Scholarship, but applications are now closed.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
