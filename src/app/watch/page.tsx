import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Countdown from "@/components/Countdown";
import Words from "@/components/Words";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import LiveButton from "@/components/LiveButton";
import NextLive from "@/components/NextLive";
import Sermons from "@/components/Sermons";
import SiteHeader from "@/components/SiteHeader";
import TeamNav from "@/components/TeamNav";
import { latestSermons, type Sermon } from "@/lib/sermons";
import { site } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `Watch | ${site.name}`,
  description: `Join ${site.name} live online, and watch our latest sermons.`,
};

const social = (label: string) =>
  site.socials.find((l) => l.label === label)!.href;
const youtube = social("YouTube");
const playlist = (id: string) => `https://www.youtube.com/playlist?list=${id}`;
const search = (words: string) =>
  `${youtube}/search?query=${encodeURIComponent(words)}`;
const thumbnail = (video: string) =>
  `https://i.ytimg.com/vi/${video}/maxresdefault.jpg`;

// The pictures are moments from the home page's film.
const ways = [
  {
    title: "Virtual Church",
    text: "Worship with us online, from 8:20AM on YouTube.",
    action: "Go to the livestream",
    href: site.live,
    image: "/images/watch/online.webp",
    alt: "A camera operator filming a service",
  },
  {
    title: "Listen on the go",
    text: "Take us with you, and listen wherever you are.",
    action: "Listen on Spotify",
    href: social("Spotify"),
    image: "/images/watch/listen.webp",
    alt: "A saxophonist playing during worship",
  },
  {
    title: "Join us in person",
    text: "We meet in Yaba, Lagos, every Sunday at 8:20AM.",
    action: "Plan your visit",
    href: "/plan-your-visit",
    image: "/images/watch/in-person.webp",
    alt: "The church gathered in front of the stage",
  },
];

// On the church's YouTube channel, each with the thumbnail of one of its
// videos. Worship has no playlist, and Recalibrate has one for each year, so
// those two open a search of the channel.
const series = [
  {
    title: "FEED",
    href: playlist("PLqmrNcbZJf5YGm-DtuvTws4hMHzCzmV2s"),
    image: thumbnail("36ApUFC8oLQ"),
  },
  {
    title: "Relationships",
    href: playlist("PLqmrNcbZJf5Zn54xoi5HUup4VboZ0dKNw"),
    image: thumbnail("ll2C2tZwr3Y"),
  },
  {
    title: "Worship",
    href: search("worship session"),
    image: thumbnail("fQsWV0OMd10"),
  },
  {
    title: "Recalibrate",
    href: search("recalibrate"),
    image: thumbnail("Bzfsb_QaLRo"),
  },
];

const newTab = { target: "_blank", rel: "noopener" };

export default async function Watch() {
  const [latest, ...others] = await latestSermons();
  const parts = [
    ...(latest ? [{ id: "latest", name: "Latest message" }] : []),
    ...(others.length ? [{ id: "sermons", name: "Recent sermons" }] : []),
    { id: "series", name: "Series" },
    { id: "ways", name: "Stay connected" },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero
          status={<Countdown />}
          lines={["Worship with", "us anywhere"]}
        >
          <LiveButton className={`${h.button} ${h.solid}`} />
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <TeamNav label="Watch" teams={parts} />
          {latest && <Latest sermon={latest} />}
          <NextLive />
          {others.length > 0 && <Sermons sermons={others} />}

          <section
            id="series"
            className={s.series}
            aria-labelledby="series-title"
          >
            <div className={s.head}>
              <h2 id="series-title" className={s.title} data-reveal="lines">
                <Words>
                  {"Teaching series to help you grow in your faith."}
                </Words>
              </h2>
              <a
                className={`ink ${s.all}`}
                data-reveal=""
                href={`${youtube}/playlists`}
                {...newTab}
              >
                View all series <Chevron />
              </a>
            </div>
            <ul data-reveal-each="">
              {series.map(({ title, href, image }) => (
                <li key={title}>
                  <a href={href} {...newTab}>
                    <div>
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="(max-width: 991px) 46vw, 23vw"
                      />
                    </div>
                    <h3>{title}</h3>
                    <span>
                      Watch series <Chevron />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section id="ways" className={s.ways} aria-labelledby="ways-title">
            <h2 id="ways-title" className={s.title} data-reveal="lines">
              <Words>Stay connected with us</Words>
            </h2>
            <ul data-reveal-each="">
              {ways.map(({ title, text, action, href, image, alt }) => (
                <li key={title}>
                  <Link href={href} {...(href.startsWith("/") ? {} : newTab)}>
                    <Image
                      src={image}
                      alt={alt}
                      fill
                      sizes="(max-width: 767px) 160vw, 45vw"
                    />
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <span>
                      {action} <Chevron />
                    </span>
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

/** The newest sermon, across the screen over its picture. */
const Latest = ({ sermon }: { sermon: Sermon }) => (
  <section id="latest" className={s.latest} aria-labelledby="latest-title">
    <Image src={sermon.image} alt="" fill sizes="100vw" />
    <div data-reveal-each="">
      <p className={s.label}>Latest message</p>
      <h2 id="latest-title" data-reveal="lines">
        <Words>{sermon.title}</Words>
      </h2>
      <p className={s.by}>
        {[sermon.preacher, sermon.date].filter(Boolean).join(" · ")}
      </p>
      <div className={s.buttons}>
        <a
          className={`ink ${h.button} ${h.solid}`}
          href={`https://www.youtube.com/watch?v=${sermon.id}`}
          {...newTab}
        >
          Watch message <Chevron />
        </a>
      </div>
    </div>
  </section>
);
