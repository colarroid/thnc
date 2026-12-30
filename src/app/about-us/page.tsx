import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Beliefs from "@/components/Beliefs";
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
  { id: "cornerstones", name: "Cornerstones" },
  { id: "values", name: "Core values" },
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
            <h2 id="vision-title" className={g.label}>
              Our vision
            </h2>
            <p className={s.vision} data-reveal="">
              {vision}
            </p>
            <div className={s.photo} data-reveal="image">
              <Image
                src="/images/about.webp"
                alt="Pastor ImisiOluwa Owolabi preaching to a full hall at Hope Nation"
                fill
                quality={90}
                sizes="(max-width: 767px) 160vw, 100vw"
              />
            </div>
            <div className={s.pair} data-reveal-each="">
              <div>
                <h2 className={g.label}>Our mission</h2>
                <p>{mission}</p>
              </div>
              <div>
                <h2 className={g.label}>Our ministry</h2>
                <p>{ministry}</p>
              </div>
            </div>
          </section>

          <section
            id="story"
            className={`${s.section} ${s.ruled}`}
            aria-labelledby="story-title"
          >
            <div className={s.head}>
              <div>
                <p className={g.label}>Our story</p>
                <h2 id="story-title" className={g.title}>
                  It began with friends, hungry for God.
                </h2>
              </div>
              <p className={g.text}>
                The Hope Nation Church, formerly known as TFOLC Hope Nation, is
                an apostolic ministry birthed out of The Fountain of Life Church
                (TFOLC).
              </p>
            </div>
            <ol className={s.story} data-reveal-each="">
              {story.map(({ year, when, text }) => (
                <li key={when}>
                  <span className={s.year}>{year}</span>
                  <h3>{when}</h3>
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
            <p className={g.label}>Our how</p>
            <h2 id="how-title" className={g.title}>
              How we live out the vision.
            </h2>
            <ul className={s.how} data-reveal-each="">
              {how.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p className={g.text}>{text}</p>
                </li>
              ))}
            </ul>
            <h2 className={`${g.label} ${s.strategyTitle}`}>Our strategy</h2>
            <dl className={s.strategy} data-reveal-each="">
              {strategy.map(({ title, text }) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd className={g.text}>{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            id="beliefs"
            className={s.section}
            aria-labelledby="beliefs-title"
          >
            <Beliefs
              label="Our beliefs"
              title="What we believe."
              items={beliefs.map((b) => ({ ...b, verse: whole(b.verse) }))}
            />
          </section>

          <section
            id="cornerstones"
            className={`${s.section} ${s.ruled}`}
            aria-labelledby="cornerstones-title"
          >
            <div className={s.narrow}>
              <p className={g.label}>Our cornerstones</p>
              <h2 id="cornerstones-title" className={g.title}>
                The truths we stand on.
              </h2>
              <ol className={s.stones} data-reveal-each="">
                {cornerstones.map(({ title, text, verse }, i) => (
                  <li key={title}>
                    <span className={s.number} aria-hidden="true">
                      {i + 1}
                    </span>
                    <h3>{title}</h3>
                    <p className={g.text}>{text}</p>
                    <p className={s.verse}>{whole(verse)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section
            id="values"
            className={`${s.section} ${s.sand}`}
            aria-labelledby="values-title"
          >
            <div className={s.values}>
              {/* The title takes the first places, so the thirteen values
                  fill the rest without a gap. */}
              <div className={s.valuesHead}>
                <p className={g.label}>Core values</p>
                <h2 id="values-title" className={g.title}>
                  What matters to us.
                </h2>
              </div>
              {values.map(({ title, text, verse }) => (
                <div key={title} className={s.value} data-reveal="fade">
                  <h3>{title}</h3>
                  <p className={g.text}>{text}</p>
                  <p className={s.verse}>{whole(verse)}</p>
                </div>
              ))}
            </div>
          </section>

          <section
            id="leaders"
            className={`${s.section} ${s.leaders}`}
            aria-labelledby="leaders-title"
          >
            <div>
              <p className={g.label}>Our leaders</p>
              <h2 id="leaders-title" className={g.title}>
                Meet our senior pastors.
              </h2>
              <p className={`${g.text} ${s.lead}`}>
                Pastors Olumide and ImisiOluwa Owolabi lead The Hope Nation
                Church together.
              </p>
              <div className={s.buttons}>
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
