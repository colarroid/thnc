import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Countdown from "@/components/Countdown";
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
    name: "Daily Prayers",
    text: "Online, until 6AM.",
    day: "Monday to Friday",
    time: "5:30AM",
    link: { href: site.zoom, label: "Join on Zoom" },
  },
  {
    name: "Feed",
    text: "Our Friday evening teaching, online.",
    day: "Fridays",
    time: "7:00PM",
    link: { href: site.zoom, label: "Join on Zoom" },
  },
  {
    name: "Sunday School",
    text: "For the whole family, children and teens included, before the main service.",
    day: "Sundays",
    time: "7:30AM",
  },
  {
    name: "Sunday Service",
    text: "Powerful teachings, vibrant worship, and a community rooted in hope, love, and faith in Christ.",
    day: "Sundays",
    time: "8:20AM",
  },
];

const steps = [
  {
    title: "Say you’re coming",
    text: "Fill in the short form below, so we can look out for you.",
    link: { href: "#coming", label: "Fill in the form" },
  },
  {
    title: "Meet your host",
    text: "Someone will welcome you at the door and show you around.",
  },
  {
    title: "Bring the family",
    text: "Sunday School starts at 7:30AM, so everyone has a place.",
  },
  {
    title: "Find your people",
    text: "After the service, meet the pastors and the departments.",
  },
];

export default async function PlanYourVisit() {
  const events = (await getEvents()).filter((e) => e.visit);
  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero status={<Countdown />} lines={["Plan your", "visit"]}>
          <a
            className={`ink ${h.button} ${h.solid}`}
            href={map}
            target="_blank"
            rel="noopener"
          >
            Get Directions <Chevron />
          </a>
          <a className={`ink ${h.button}`} href="#coming">
            Say you’re coming <Chevron />
          </a>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <section className={s.first} aria-labelledby="first-title">
            <p className={s.label}>New here?</p>
            <h2 id="first-title" className={s.line}>
              Your first Sunday with us
            </h2>
            <ol className={s.steps} data-reveal-each="">
              {steps.map(({ title, text, link }, i) => (
                <li key={title}>
                  <span className={s.number} aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {link && (
                    <a className={`ink ${s.button}`} href={link.href}>
                      {link.label} <Chevron />
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </section>

          {/* The Give page's rows: the same width, swinging in as they do there. */}
          <section className={s.times} aria-labelledby="times-title">
            <h2 id="times-title" className={`${s.label} ${rows.accounts}`}>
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
              <p className={s.label}>Say you’re coming</p>
              <h2 id="coming-title" className={s.line}>
                We’d love to worship with you.
              </h2>
              <p className={s.instead}>
                Can’t make it in person?{" "}
                <Link href="/watch">Watch online instead</Link>
              </p>
            </div>
            <VisitForm events={events} />
          </section>

          <section className={s.where} aria-labelledby="where-title">
            <div className={s.picture} data-reveal="image">
              <Image
                src="/video/hero-poster.webp"
                alt="Hope Nation Church banners along the street"
                fill
                sizes="(max-width: 767px) 100vw, 55vw"
              />
            </div>
            <div className={s.place} data-reveal-each="">
              <h2 id="where-title" className={s.label}>
                Where we meet
              </h2>
              <address className={s.address}>{address}</address>
              <a
                className={`ink ${s.button}`}
                href={map}
                target="_blank"
                rel="noopener"
              >
                Get Directions <Chevron />
              </a>
              <p className={s.call}>
                Can’t find us? Call{" "}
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
