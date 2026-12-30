import type { Metadata } from "next";
import Link from "next/link";
import EventsBrowser from "@/components/EventsBrowser";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import { sayWhen } from "@/lib/events";
import { getCalendar, getComing } from "@/lib/eventStore";
import { site } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `Events | ${site.name}`,
  description: `What is coming up at ${site.name} in Yaba, Lagos, and the full calendar for the year.`,
};

export default async function Events() {
  const [coming, { events, day }] = await Promise.all([
    getComing(false, 100),
    getCalendar(),
  ]);
  const [next] = coming;

  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero
          status={next ? `Next: ${next.title}, ${sayWhen(next)}` : "What’s on"}
          lines={["There’s always", "something on"]}
        >
          <a className={`ink ${h.button} ${h.solid}`} href="#calendar">
            View Full Calendar <Chevron />
          </a>
          <Link className={`ink ${h.button}`} href="/plan-your-visit">
            Plan Your Visit <Chevron />
          </Link>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <EventsBrowser coming={coming} events={events} day={day} />
        </div>
      </main>
      <Footer />
    </>
  );
}
