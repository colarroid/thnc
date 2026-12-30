import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Beliefs from "@/components/Beliefs";
import Words from "@/components/Words";
import Values from "@/components/Values";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import TeamNav from "@/components/TeamNav";
import {
  beliefs,
  cornerstones,
  how,
  ministry,
  mission,
  story,
  strategy,
  values,
  vision,
} from "@/lib/about";
import { bioPath, teams } from "@/lib/ministers";
import { site } from "@/lib/site";
import g from "../get-involved/page.module.css";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `About Hope Nation | ${site.name}`,
  description: `The vision, story, beliefs and core values of ${site.name}, an apostolic church in Yaba, Lagos.`,
};

const parts = [
  { id: "vision", name: "Vision" },
  { id: "story", name: "Story" },
  { id: "how", name: "How" },
  { id: "beliefs", name: "Beliefs" },
  { id: "values", name: "Core values" },
  { id: "cornerstones", name: "Cornerstones" },
  { id: "leaders", name: "Leaders" },
];

const [{ members: pastors }] = teams;

/** Verses that only break between one and the next. */
const whole = (verse: string) =>
  verse
    .replace(/ /g, "\u00a0")
    .replace(/,\u00a0/g, ", ")
    .replace(/–/g, "\u2060–\u2060");

export default function About() {
  return (
    <>
      <SiteHeader />
      <main className={s.main}>
        <GlowHero status="About Hope Nation" lines={["A movement,", "sent."]}>
          <a className={`ink ${h.button} ${h.solid}`} href="#story">
            Our Story <Chevron />
          </a>
          <a className={`ink ${h.button}`} href="#beliefs">
            What We Believe <Chevron />
          </a>
        </GlowHero>
        <TeamNav label="About" teams={parts} />

        <div data-theme="light" className={`${g.page} ${s.page}`}>
          <section
            id="vision"
            className={s.section}
            aria-labelledby="vision-title"
          >
            <h2 id="vision-title" className={g.label} data-reveal="">
              Our vision
            </h2>
            <p className={s.vision} data-reveal="lines">
              <Words>{vision}</Words>
            </p>
            <div className={s.photo} data-reveal="image">
              <Image
                src="/images/about-panel.webp"
                alt="Six people laughing together in a conversation on stage at Hope Nation"
                fill
                quality={90}
                sizes="100vw"
              />
            </div>
            <div className={s.pair}>
              <div>
                <h2 className={g.label} data-reveal="">
                  Our mission
                </h2>
                <p data-reveal="lines">
                  <Words>{mission}</Words>
                </p>
              </div>
              <div>
                <h2 className={g.label} data-reveal="">
                  Our ministry
                </h2>
                <p data-reveal="lines">
                  <Words>{ministry}</Words>
                </p>
              </div>
            </div>
          </section>

          <section
            id="story"
            className={`${s.section} ${s.ruled}`}
            aria-labelledby="story-title"
          >
            <h2 id="story-title" className={g.label} data-reveal="">
              Our story
            </h2>
            <ol className={s.story} data-reveal-each="">
              {story.map(({ when, title, text }) => (
                <li key={when}>
                  <span className={s.when}>{when}</span>
                  <h3>{title}</h3>
                  <p className={g.text}>{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            id="how"
            className={`${s.section} ${s.sand}`}
            aria-labelledby="how-title"
          >
            <div className={s.how}>
              <div>
                <p className={g.label} data-reveal="">
                  Our how
                </p>
                <h2 id="how-title" className={g.title} data-reveal="lines">
                  <Words>{"How we live out the vision."}</Words>
                </h2>
              </div>
              <Rows name="how" items={how} />
            </div>
            <div className={s.how}>
              <h2 className={g.title} data-reveal="lines">
                <Words>Our strategy.</Words>
              </h2>
              <Rows name="strategy" items={strategy} />
            </div>
          </section>

          <section
            id="beliefs"
            className={s.section}
            aria-labelledby="beliefs-title"
          >
            <Beliefs
              label="Our beliefs"
              title="We believe in"
              items={beliefs.map((b) => ({ ...b, verse: whole(b.verse) }))}
            />
          </section>

          <section
            id="values"
            className={`${s.section} ${s.ruled}`}
            aria-labelledby="values-title"
          >
            <div className={s.narrow}>
              <p className={g.label} data-reveal="">
                Core values
              </p>
              <h2 id="values-title" className={g.title} data-reveal="lines">
                <Words>{"What matters to us."}</Words>
              </h2>
            </div>
            <Values
              groups={values.map(({ name, values }) => ({
                name,
                values: values.map((v) => ({ ...v, verse: whole(v.verse) })),
              }))}
            />
          </section>

          <section
            id="cornerstones"
            className={`${s.section} ${s.sand}`}
            aria-labelledby="cornerstones-title"
          >
            <div className={s.narrow}>
              <p className={g.label} data-reveal="">
                Our cornerstones
              </p>
              <h2
                id="cornerstones-title"
                className={g.title}
                data-reveal="lines"
              >
                <Words>{"The truths we stand on."}</Words>
              </h2>
            </div>
            <ol
              className={s.stones}
              style={
                {
                  "--of": cornerstones.length - 1,
                  "--all": cornerstones.map((_, i) => `--stone-${i}`).join(),
                } as CSSProperties
              }
            >
              {cornerstones.map(({ title, text, verse }, i) => (
                <li
                  key={title}
                  style={
                    {
                      "--i": i,
                      "--own": `--stone-${i}`,
                      "--next": `--stone-${i + 1}`,
                    } as CSSProperties
                  }
                >
                  <span className={s.number} aria-hidden="true">
                    {two(i + 1)} / {two(cornerstones.length)}
                  </span>
                  <h3>{title}</h3>
                  <p className={g.text}>{text}</p>
                  <p className={s.stoneVerse}>{whole(verse)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            id="leaders"
            className={`${s.section} ${s.leaders}`}
            aria-labelledby="leaders-title"
          >
            <div>
              <p className={g.label} data-reveal="">
                Our leaders
              </p>
              <h2 id="leaders-title" className={g.title} data-reveal="lines">
                <Words>{"Meet our senior pastors."}</Words>
              </h2>
              <p className={`${g.text} ${s.lead}`} data-reveal="">
                Pastors Olumide and ImisiOluwa Owolabi lead The Hope Nation
                Church together.
              </p>
              <div className={s.buttons} data-reveal="">
                <Link className={`ink ${g.button}`} href="/leadership">
                  Meet the Team <Chevron />
                </Link>
                <Link
                  className={`ink ${g.button} ${s.plain}`}
                  href="/plan-your-visit"
                >
                  Plan Your Visit <Chevron />
                </Link>
              </div>
            </div>
            <ul className={s.pastors} data-reveal-each="">
              {pastors.map((pastor) => (
                <li key={pastor.name}>
                  <Link href={bioPath(pastor) ?? "/leadership"}>
                    <span className={s.portrait}>
                      <Image
                        src={pastor.photo}
                        alt=""
                        fill
                        sizes="(max-width: 767px) 50vw, 28vw"
                      />
                    </span>
                    <span className={s.pastor}>{pastor.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

const two = (n: number) => String(n).padStart(2, "0");

/** Titles that open on their text. One name between them: opening one closes
    the last. */
function Rows({
  name,
  items,
}: {
  name: string;
  items: { title: string; text: string }[];
}) {
  return (
    <ul className={`${g.list} ${s.rows}`} data-reveal-each="">
      {items.map(({ title, text }, i) => (
        <li key={title}>
          <details name={name} open={i === 0}>
            <summary>
              <h3>{title}</h3>
            </summary>
            <p className={g.text}>{text}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
