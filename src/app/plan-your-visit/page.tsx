import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Countdown from "@/components/Countdown";
import Words from "@/components/Words";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import VisitForm from "@/components/VisitForm";
import { getEvents } from "@/lib/eventStore";
import { site } from "@/lib/site";
import rows from "../give/page.module.css";
import s from "./page.module.css";

const { phones, address, map } = site.contact;

export const metadata: Metadata = {
  title: `Plan Your Visit | ${site.name}`,
  description: `When and where ${site.name} meets in Yaba, Lagos, and how to find us.`,
};

const times = [
  {
    name: "Sunday School",
    text: "A time to break down God’s Word, ask questions and grow in our understanding of Scripture. There are also dedicated sessions for children and teenagers.",
    day: "Sundays",
    time: "7:30 AM",
  },
  {
    name: "Sunday Service",
    text: "Join us for life-changing teachings, worship and fellowship as we gather to grow in faith and experience God’s presence.",
    day: "Sundays",
    time: "8:20 AM",
  },
  {
    name: "Daily Prayers",
    text: "Start your weekday mornings in prayer as we gather online to seek God, pray together and commit our day to Him.",
    day: "Monday to Friday",
    time: "5:30 AM",
    link: { href: site.zoom, label: "Join on Zoom" },
  },
  {
    name: "FEED",
    text: "Our weekday service is a time to grow in God’s Word, deepen our understanding of Scripture and fellowship together.",
    day: "Fridays",
    time: "7:00 PM",
    link: { href: site.zoom, label: "Join on Zoom" },
  },
];

const steps = [
  {
    title: "Say you’re coming",
    text: (
      <>
        Let us know you’re visiting by{" "}
        <a href="#coming">filling out the short form below</a>, so we can look
        out for you.
      </>
    ),
  },
  {
    title: "Meet your host",
    text: "Someone from our welcome team will be at the door to receive you and help you find your way around.",
  },
  {
    title: "Bring the family",
    text: "There’s a place for everyone! Our Sunday School has dedicated sessions for children and teenagers, while everyone can take part in learning and growing together.",
  },
  {
    title: "Find your people",
    text: "Get to know people, make new friends and find your place in the Hope Nation family.",
  },
];

export default async function PlanYourVisit() {
  const events = (await getEvents()).filter((e) => e.visit);
  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero
          status={<Countdown />}
          lines={["We’ve saved", "a seat for you"]}
        >
          <a className={`ink ${h.button} ${h.solid}`} href="#coming">
            Say you’re coming <Chevron />
          </a>
          <a
            className={`ink ${h.button}`}
            href={map}
            target="_blank"
            rel="noopener"
          >
            Get Directions <Chevron />
          </a>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <section className={s.first} aria-labelledby="first-title">
            <p className={s.label} data-reveal="">
              New here?
            </p>
            <h2 id="first-title" className={s.line} data-reveal="lines">
              <Words>{"Plan your first Sunday with us"}</Words>
            </h2>
            <ol className={s.steps} data-reveal-each="">
              {steps.map(({ title, text }, i) => (
                <li key={title}>
                  <span className={s.number} aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* The Give page's rows: the same width, swinging in as they do there. */}
          <section className={s.times} aria-labelledby="times-title">
            <h2
              id="times-title"
              className={`${s.label} ${rows.accounts}`}
              data-reveal=""
            >
              What to expect
            </h2>
            <ul className={rows.accounts}>
              {times.map(({ name, text, day, time, link }) => (
                <li key={name} className={rows.account}>
                  <div className={rows.row}>
                    <div>
                      <h3 className={s.name}>{name}</h3>
                      <p className={s.text}>
                        {text}
                        {link && (
                          <>
                            {" "}
                            <a href={link.href} target="_blank" rel="noopener">
                              {link.label}
                            </a>
                          </>
                        )}
                      </p>
                    </div>
                    <p className={s.when}>
                      <span className={s.day}>{day}</span>
                      <span className={s.time}>{time}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="coming"
            className={s.coming}
            aria-labelledby="coming-title"
          >
            <div>
              <p className={s.label} data-reveal="">
                Say you’re coming
              </p>
              <h2 id="coming-title" className={s.line} data-reveal="lines">
                <Words>{"We’d love to worship with you."}</Words>
              </h2>
              <p className={s.instead} data-reveal="">
                Can’t make it in person?{" "}
                <Link href="/watch">Watch online instead</Link>
              </p>
            </div>
            <VisitForm events={events} />
          </section>

          <section className={s.where} aria-labelledby="where-title">
            <div className={s.picture} data-reveal="image">
              <Image
                src="/images/banners.webp"
                alt="Hope Nation Church banners along the street"
                fill
                sizes="(max-width: 767px) 100vw, 55vw"
              />
            </div>
            <div className={s.place} data-reveal-each="">
              <h2 id="where-title" className={s.label}>
                Where we meet
              </h2>
              <address className={s.address} data-reveal="lines">
                <Words>{address}</Words>
              </address>
              <a
                className={`ink ${s.button}`}
                href={map}
                target="_blank"
                rel="noopener"
              >
                Get Directions <Chevron />
              </a>
              <p className={s.call}>
                Call{" "}
                {phones.map((phone, i) => (
                  <span key={phone}>
                    {i > 0 && " or "}
                    <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
                  </span>
                ))}
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
