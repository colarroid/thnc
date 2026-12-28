"use client";

import { useState } from "react";
import { scholarship } from "@/lib/scholarship";

const { faq } = scholarship;
const half = Math.ceil(faq.length / 2);

/** The questions in two columns, one answer open at a time. */
export default function ScholarshipFaq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="sch-faq">
      {[0, half].map((from) => (
        <div key={from} className="sch-faq__col">
          {faq.slice(from, from + half).map(({ q, a }, n) => {
            const i = from + n;
            return (
              <div key={q} className="sch-faq__item">
                <h3>
                  <button
                    type="button"
                    className="sch-faq__btn"
                    id={`faq-q${i}`}
                    aria-expanded={open === i}
                    aria-controls={`faq-a${i}`}
                    onClick={() => setOpen(open === i ? null : i)}
                  >
                    {q}
                    <span aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className="sch-faq__a"
                  id={`faq-a${i}`}
                  role="region"
                  aria-labelledby={`faq-q${i}`}
                  hidden={open !== i}
                >
                  <p>{a}</p>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
