import type { CSSProperties } from "react";
import { Playfair_Display } from "next/font/google";
import Image from "next/image";
import { latestSermons, type Sermon } from "@/lib/sermons";
import { site } from "@/lib/site";
import { Chevron } from "./heroButton";
import { Drift } from "./FooterEnd";
import SermonPointer from "./SermonPointer";
import s from "./Sermons.module.css";

// The home hero's title face.
const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

const youtube = site.socials.find((l) => l.label === "YouTube")!.href;

/** The newest Sunday sermons, under a title that drifts across the page. */
export default async function Sermons() {
  const sermons = await latestSermons();
  if (!sermons.length) return null;

  return (
    <section className={s.sermons} aria-labelledby="sermons-title">
      <h2 id="sermons-title" className="sr-only">
        Latest sermons
      </h2>
      {/* Two equal halves: the drift ends where the second one starts. */}
      <Drift className={`${s.title} ${playfair.className}`}>
        {[1, 2, 3, 4].map((n) => (
          <span key={n}>
            Latest sermons <i />
          </span>
        ))}
      </Drift>

      <div className={s.body}>
        <div className={s.invite} data-reveal-each="">
          <p className={s.label}>Sermons</p>
          <p className={s.line}>
            There’s a word for you in what God is saying.
          </p>
          <a
            href={`${youtube}/videos`}
            target="_blank"
            rel="noopener"
            className={`ink ${s.more}`}
          >
            View more on YouTube <Chevron />
          </a>
        </div>
        <div>
          <SermonPointer>
            <List sermons={sermons} />
          </SermonPointer>
        </div>
      </div>
    </section>
  );
}

const List = ({ sermons }: { sermons: Sermon[] }) => (
  <ol className={s.list}>
    {sermons.map(({ id, title, preacher, date, image }, i) => (
      <li key={id} className={s.sermon} data-sermon="">
        <div className={s.picture} data-reveal="image">
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 767px) 85vw, (max-width: 991px) 50vw, 37vw"
          />
          <span className={s.veil} />
          {/* Three moments from the video, which YouTube picks. The browser
              fetches them only when they are first shown (see the CSS). */}
          <span className={s.preview}>
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                style={
                  {
                    "--still": `url(https://i.ytimg.com/vi/${id}/sd${n}.jpg)`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        </div>
        <div className={s.about}>
          <p className={s.count} aria-hidden="true">
            {i + 1}/{sermons.length}
          </p>
          <div>
            <h3>
              <a
                href={`https://www.youtube.com/watch?v=${id}`}
                target="_blank"
                rel="noopener"
              >
                {title}
              </a>
            </h3>
            {preacher && <p className={s.preacher}>{preacher}</p>}
            <p className={s.date}>{date}</p>
          </div>
        </div>
      </li>
    ))}
  </ol>
);
