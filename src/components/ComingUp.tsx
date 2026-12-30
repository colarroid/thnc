import Link from "next/link";
import { getComing } from "@/lib/eventStore";
import EventCards from "./EventCard";
import { Chevron } from "./heroButton";
import Words from "./Words";
import s from "./ComingUp.module.css";

/** The home page's next events; nothing while there are none. */
export default async function ComingUp() {
  const events = await getComing(true, 4);
  if (!events.length) return null;
  return (
    <section className={s.coming} aria-labelledby="coming-up-title">
      <div className={s.head}>
        <div>
          <p className={s.label} data-reveal="">
            Events
          </p>
          <h2 id="coming-up-title" className={s.title} data-reveal="lines">
            <Words>{"What’s Coming Up"}</Words>
          </h2>
        </div>
        <Link href="/events" className={`ink ${s.all}`}>
          See all events <Chevron />
        </Link>
      </div>
      <EventCards events={events} />
    </section>
  );
}
