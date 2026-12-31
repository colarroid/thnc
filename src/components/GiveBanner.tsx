import Link from "next/link";
import { Chevron } from "./heroButton";
import Words from "./Words";
import s from "./GiveBanner.module.css";

/** The way to the Give page, just before the footer. */
export default function GiveBanner({
  spaced = false,
}: {
  /** Room above it too, where the section before leaves none. */
  spaced?: boolean;
}) {
  return (
    <section
      className={spaced ? `${s.section} ${s.spaced}` : s.section}
      aria-labelledby="give-title"
    >
      <div className={s.card}>
        <div>
          <p className={s.label} data-reveal="">
            Want to give?
          </p>
          <h2 id="give-title" className={s.title} data-reveal="lines">
            <Words>Offering, tithe or seed of faith</Words>
          </h2>
          <p className={s.text} data-reveal="">
            When you give, you’re not just donating; you’re investing in
            transformed lives, restored hearts, and the growth of God’s kingdom.
          </p>
        </div>
        <Link href="/give" className={`ink ${s.button}`}>
          Give Today <Chevron />
        </Link>
      </div>
    </section>
  );
}
