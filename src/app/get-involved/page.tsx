import type { Metadata } from "next";
import Link from "next/link";
import ConnectForm from "@/components/ConnectForm";
import Words from "@/components/Words";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import { departments, sayWhen, type Department } from "@/lib/events";
import { getComing } from "@/lib/eventStore";
import { site } from "@/lib/site";
import GroupCard from "./GroupCard";
import TeamList from "./TeamList";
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
  banner: { src: string; alt: string };
}[] = [
  {
    name: departments.men.name,
    who: "For men",
    text: "Meet the men of the church, and pray together at When Men Pray every month.",
    department: "men",
    banner: {
      src: "/images/events/when-men-pray.webp",
      alt: "When Men Pray, by Men of Hope: a man praying with his fists raised",
    },
  },
  {
    name: departments.women.name,
    who: "For women",
    text: "Meet the women of the church, and come together for Tikvah Hour every month.",
    department: "women",
    banner: {
      src: "/images/events/tikvah-hour.webp",
      alt: "Tikvah Woman: Hope. Become. Impact. Legacy.",
    },
  },
  {
    name: "Singles",
    who: "For singles",
    text: "Make friends with other singles in the church, and grow in faith together.",
    banner: {
      src: "/images/connect/singles.webp",
      alt: "Intimacy: a red heart with a door standing open and a ladder up to it",
    },
  },
  {
    name: "Married",
    who: "For married people",
    text: "Get to know other married people in the church, and encourage one another.",
    banner: {
      src: "/images/connect/married.webp",
      alt: "A smiling couple in front of a large red heart",
    },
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
                <p className={s.label} data-reveal="">
                  Connect
                </p>
                <h2 id="groups-title" className={s.title} data-reveal="lines">
                  <Words>{"Find your people in a group."}</Words>
                </h2>
              </div>
              <a className={`ink ${s.button}`} href="#connect">
                Join a group <Chevron />
              </a>
            </div>
            <ul className={s.grid} data-reveal-each="">
              {groups.map(({ name, who, text, department, banner }) => {
                const next =
                  department && coming.find((e) => e.department === department);
                return (
                  <GroupCard key={name} name={name} who={who} banner={banner}>
                    <p>{text}</p>
                    {next && (
                      <Link className={s.next} href={`/events#${next.id}`}>
                        <span>Next: {next.title}</span>
                        <span>{sayWhen(next)}</span>
                      </Link>
                    )}
                  </GroupCard>
                );
              })}
            </ul>
          </section>

          <TeamList />

          <section
            id="connect"
            className={s.join}
            aria-labelledby="connect-title"
          >
            {/* The same place, with "Serve" chosen on the form. */}
            <span id="serve" className={s.spot} />
            <div>
              <p className={s.label} data-reveal="">
                Tell us about you
              </p>
              <h2 id="connect-title" className={s.title} data-reveal="lines">
                <Words>{"Let’s get you connected."}</Words>
              </h2>
              <ol className={s.steps} data-reveal-each="">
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
