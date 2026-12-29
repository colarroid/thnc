import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Countdown from "@/components/Countdown";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import { site } from "@/lib/site";
import rows from "../give/page.module.css";
import s from "./page.module.css";

const { phones, address, map } = site.contact;
const telegram = site.socials.find((l) => l.label === "Telegram")!.href;

export const metadata: Metadata = {
  title: `Plan Your Visit | ${site.name}`,
  description: `When and where ${site.name} meets in Yaba, Lagos, and how to find us.`,
};

const times = [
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
    time: "8AM",
  },
  {
    name: "Daily Prayers",
    text: "Online, on Telegram, until 6AM.",
    day: "Monday to Friday",
    time: "5:30AM",
    link: { href: telegram, label: "Join Telegram" },
  },
];

const steps = [
  {
    title: "Say you’re coming",
    text: "Send us a short message, so we can look out for you.",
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

export default function PlanYourVisit() {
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
          <Link className={`ink ${h.button}`} href="/contact-us">
            Say you’re coming <Chevron />
          </Link>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          {/* The Give page's rows: the same width, swinging in as they do there. */}
          <section className={s.times} aria-labelledby="times-title">
            <h2 id="times-title" className={`${s.label} ${rows.accounts}`}>
              Service times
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

          <section className={s.first} aria-labelledby="first-title">
            <p className={s.label}>New here?</p>
            <h2 id="first-title" className={s.line}>
              Your first Sunday with us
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

          <section className={s.where} aria-labelledby="where-title">
            <div className={s.picture} data-reveal="image">
              <Image
                src="/video/hero-poster.jpg"
                alt="Hope Nation Church banners along the street"
                fill
                sizes="(max-width: 767px) 100vw, 55vw"
              />
            </div>
            <div className={s.place} data-reveal-each="">
              <h2 id="where-title" className={s.label}>
                Where we meet
              </h2>
              <address className={s.address}>{address}, Lagos</address>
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

          <section
            className={s.hello}
            aria-labelledby="hello-title"
            data-reveal-each=""
          >
            <h2 id="hello-title" className={s.line}>
              We’d love to worship with you this Sunday.
            </h2>
            <div className={s.actions}>
              <Link className={`ink ${s.button}`} href="/contact-us">
                Say you’re coming <Chevron />
              </Link>
              <Link className={`ink ${s.button} ${s.quiet}`} href="/watch">
                Watch online instead <Chevron />
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
