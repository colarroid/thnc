"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { scholarship } from "@/lib/scholarship";
import Modal from "./Modal";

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

/** Four quick questions, one at a time, answered on the spot. Nothing is saved
    or sent. */
export default function ScholarshipChecker() {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  // Which way it moves, for the slide.
  const [back, setBack] = useState(false);

  const no = at > 0 && answers[at - 1] === QUESTIONS[at - 1].ends;
  const yes = !no && at === QUESTIONS.length;
  const question = QUESTIONS[at];

  const go = (to: number, chosen = answers) => {
    setBack(to < at);
    setAnswers(chosen);
    setAt(to);
  };
  // To the new question, or the result.
  useEffect(() => {
    if (dialog.current?.open) heading.current?.focus();
  }, [at]);

  return (
    <Modal
      ref={dialog}
      id={ID}
      title={`${ID}-title`}
      className="sch-checker"
      onClose={() => go(0, [])}
    >
      <div className="sch-checker__head">
        <h2 id={`${ID}-title`}>Check if you qualify</h2>
        <p>Four quick questions. Nothing you tick here is saved or sent.</p>
        <div className="sch-checker__bar" aria-hidden="true">
          {QUESTIONS.map((q, i) => (
            <i key={q.ask} data-done={i < at || undefined} />
          ))}
        </div>
      </div>
      <div key={at} className="sch-checker__body" data-back={back || undefined}>
        {no || yes ? (
          <>
            <h3 ref={heading} tabIndex={-1}>
              {no
                ? "Not this year"
                : scholarship.open
                  ? "You can apply"
                  : "You meet the conditions"}
            </h3>
            <p>
              {no
                ? "Thank you for your interest. Based on your answers, you are not eligible for this year’s scholarship."
                : scholarship.open
                  ? "Based on your answers, you can apply for The Hope Nation Church Scholarship."
                  : "Based on your answers, you qualify for The Hope Nation Church Scholarship, but applications are now closed."}
            </p>
            {yes && scholarship.open && (
              <a
                className="ink sch-btn sch-btn--primary"
                href={scholarship.form}
              >
                Apply now
              </a>
            )}
          </>
        ) : (
          <>
            <p className="sch-checker__count">
              Question {at + 1} of {QUESTIONS.length}
            </p>
            <h3 ref={heading} tabIndex={-1}>
              {question.ask}
            </h3>
            <div
              className={`sch-choices ${question.options === YES_NO ? "sch-choices--inline" : ""}`}
            >
              {question.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="sch-choice"
                  aria-pressed={answers[at] === option}
                  onClick={() => go(at + 1, [...answers.slice(0, at), option])}
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}
        {at > 0 && (
          <button
            type="button"
            className="sch-checker__back"
            onClick={() => go(at - 1)}
          >
            {no || yes ? "Change my answer" : "Back"}
          </button>
        )}
      </div>
    </Modal>
  );
}
