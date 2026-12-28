"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { scholarship } from "@/lib/scholarship";
import SchIcon from "./SchIcon";

const groups = scholarship.documents;

/** Pick a group, then tick off each document as it's ready. Nothing is saved. */
export default function ScholarshipDocs() {
  const [group, setGroup] = useState(0);
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const { items } = groups[group];
  const done = items.filter((_, i) => ticked[`${group}-${i}`]).length;

  const onKey = (e: KeyboardEvent) => {
    const last = groups.length - 1;
    const to = {
      ArrowRight: group === last ? 0 : group + 1,
      ArrowLeft: group === 0 ? last : group - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setGroup(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className="sch-docs">
      <div className="sch-docs__main">
        <div className="sch-docs__pick">
          <p className="sch-docs__ask" id="docs-ask">
            Which group are you in?
          </p>
          <div className="sch-seg" role="tablist" aria-labelledby="docs-ask">
            {groups.map((g, i) => (
              <button
                key={g.group}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`docs-tab-${i}`}
                aria-controls="docs-panel"
                aria-selected={i === group}
                tabIndex={i === group ? 0 : -1}
                onClick={() => setGroup(i)}
                onKeyDown={onKey}
              >
                {g.group}
              </button>
            ))}
          </div>
        </div>
        <div
          className="sch-doclist"
          role="tabpanel"
          id="docs-panel"
          aria-labelledby={`docs-tab-${group}`}
        >
          {items.map((doc, i) => {
            const key = `${group}-${i}`;
            return (
              <label key={key} className="sch-doc">
                <input
                  type="checkbox"
                  checked={!!ticked[key]}
                  onChange={(e) =>
                    setTicked({ ...ticked, [key]: e.target.checked })
                  }
                />
                <span className="sch-doc__tick" aria-hidden="true">
                  <SchIcon name="check" />
                </span>
                <span className="sch-doc__name">
                  {doc.name} {doc.detail && <small>{doc.detail}</small>}
                </span>
                <span
                  className={`sch-tag ${doc.optional ? "sch-tag--soft" : ""}`}
                >
                  {doc.optional ? "Optional" : "Needed"}
                </span>
              </label>
            );
          })}
        </div>
        <p className="sch-docs__hint">
          Tick each one as you get it ready. Nothing you tick here is saved or
          sent.
        </p>
      </div>
      <aside className="sch-docs__side">
        <div className="sch-docs__progress">
          <p className="sch-docs__label">Ready to upload</p>
          <p className="sch-docs__count" aria-live="polite">
            <b>{done}</b>
            <span>/ {items.length}</span>
          </p>
          <div className="sch-docs__bar" aria-hidden="true">
            <i style={{ width: `${(done / items.length) * 100}%` }} />
          </div>
        </div>
        <ul className="sch-docs__rules">
          <li>
            <span className="sch-docs__ricon">
              <SchIcon name="form" />
            </span>
            <span>
              <strong>Photo or PDF</strong>Clear and readable, no larger than
              10MB per file.
            </span>
          </li>
          <li>
            <span className="sch-docs__ricon">
              <SchIcon name="people" />
            </span>
            <span>
              <strong>Two referees</strong>You will also need the details of two
              referees: your parent or guardian, and one other referee. Please
              let them know that they may be contacted as part of the
              application process.
            </span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
