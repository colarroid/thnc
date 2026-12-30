import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ConnectForm from "@/components/ConnectForm";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import { teams } from "@/lib/connect";
import { departments, sayWhen, type Department } from "@/lib/events";
import { getComing } from "@/lib/eventStore";
import { site } from "@/lib/site";
import s from "./page.module.css";

const { phones } = site.contact;

export const metadata: Metadata = {
  title: `Get Involved | ${site.name}`,
  description: `Join a group or serve on a team at ${site.name}.`,
};

/** `department`: whose next event is shown under it. */
const groups: {
  name: string;
  who: string;
  text: string;
  department?: Department;
}[] = [
  {
    name: departments.men.name,
    who: "For men",
    text: "Meet the men of the church, and pray together at When Men Pray every month.",
    department: "men",
  },
  {
    name: departments.women.name,
    who: "For women",
    text: "Meet the women of the church, and come together for Tikvah Hour every month.",
    department: "women",
  },
  {
    name: "Singles",
    who: "For singles",
    text: "Make friends with other singles in the church, and grow in faith together.",
  },
  {
    name: "Married",
    who: "For married people",
    text: "Get to know other married people in the church, and encourage one another.",
  },
];

const steps = [
  "Fill in the form. It takes about a minute.",
  "Someone from the group or team gets in touch.",
  "They introduce you, and you’re in.",
];

export default async function GetInvolved() {
  const coming = await getComing(false, 40);
  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero
          status="There’s a place for you here"
          open
          lines={["Get", "involved"]}
        >
          <a className={`ink ${h.button} ${h.solid}`} href="#connect">
            Join a group <Chevron />
          </a>
          <a className={`ink ${h.button}`} href="#serve">
            Serve on a team <Chevron />
          </a>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <section className={s.groups} aria-labelledby="groups-title">
            <div className={s.head}>
              <div>
                <p className={s.label}>Connect</p>
                <h2 id="groups-title" className={s.title}>
                  Find your people in a group.
                </h2>
              </div>
              <a className={`ink ${s.button}`} href="#connect">
                Join a group <Chevron />
              </a>
            </div>
            <ul className={s.grid} data-reveal-each="">
              {groups.map(({ name, who, text, department }) => {
                const next =
                  department && coming.find((e) => e.department === department);
                return (
                  <li key={name}>
                    <p className={s.who}>{who}</p>
                    <h3>{name}</h3>
                    <p className={s.text}>{text}</p>
                    {next && (
                      <Link className={s.next} href={`/events#${next.id}`}>
                        <span>Next: {next.title}</span>
                        <span>{sayWhen(next)}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={s.teams} aria-labelledby="teams-title">
            <div className={s.picture} data-reveal="image">
              <Image
                src="/images/connect/singing.webp"
                alt="Three singers leading worship at Hope Nation"
                fill
                quality={90}
                sizes="(max-width: 767px) 130vw, 65vw"
              />
            </div>
            <div>
              <p className={s.label}>Serve</p>
              <h2 id="teams-title" className={s.title}>
                Use your gifts on a team.
              </h2>
              <ul className={s.list} data-reveal-each="">
                {/* One name between them: opening one closes the last. */}
                {teams.map(({ name, text }, i) => (
                  <li key={name}>
                    <details name="team" open={i === 0}>
                      <summary>
                        <h3>{name}</h3>
                      </summary>
                      <p className={s.text}>{text}</p>
                    </details>
                  </li>
                ))}
              </ul>
              <a className={`ink ${s.button}`} href="#serve">
                Serve on a team <Chevron />
              </a>
            </div>
          </section>

          <section
            id="connect"
            className={s.join}
            aria-labelledby="connect-title"
          >
            {/* The same place, with "Serve" chosen on the form. */}
            <span id="serve" className={s.spot} />
            <div>
              <p className={s.label}>Tell us about you</p>
              <h2 id="connect-title" className={s.title}>
                Let’s get you connected.
              </h2>
              <ol className={s.steps}>
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className={s.call}>
                Rather talk to someone? Call{" "}
                {phones.map((phone, i) => (
                  <span key={phone}>
                    {i > 0 && " or "}
                    <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
                  </span>
                ))}
              </p>
            </div>
            <ConnectForm />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
