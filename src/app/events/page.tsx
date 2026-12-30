import type { Metadata } from "next";
import Link from "next/link";
import EventCards from "@/components/EventCard";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import { sayWhen } from "@/lib/events";
import { getComing } from "@/lib/eventStore";
import { site } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `Events | ${site.name}`,
  description: `What is coming up at ${site.name} in Yaba, Lagos, and the full calendar for the year.`,
};

export default async function Events() {
  const events = await getComing(false, 8);
  const [next] = events;

  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero
          status={next ? `Next: ${next.title}, ${sayWhen(next)}` : "What’s on"}
          lines={["There’s always", "something on"]}
        >
          <Link
            className={`ink ${h.button} ${h.solid}`}
            href="/events/calendar"
          >
            View Full Calendar <Chevron />
          </Link>
          <Link className={`ink ${h.button}`} href="/plan-your-visit">
            Plan Your Visit <Chevron />
          </Link>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <section className={s.coming} aria-labelledby="coming-title">
            <div className={s.head}>
              <h2 id="coming-title" className={s.title}>
                Coming up
              </h2>
              <Link className={`ink ${s.button}`} href="/events/calendar">
                View full calendar <Chevron />
              </Link>
            </div>
            {events.length > 0 ? (
              <EventCards events={events} />
            ) : (
              <p className={s.none}>
                Nothing is planned just yet. We still meet every Sunday at
                8:20AM.
              </p>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
