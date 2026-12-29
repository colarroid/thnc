import type { CSSProperties } from "react";
import { Playfair_Display } from "next/font/google";
import Image from "next/image";
import type { Sermon } from "@/lib/sermons";
import { site } from "@/lib/site";
import { Chevron } from "./heroButton";
import { Drift } from "./FooterEnd";
import SermonRow from "./SermonRow";
import s from "./Sermons.module.css";

// The home hero's title face.
const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

const youtube = site.socials.find((l) => l.label === "YouTube")!.href;

/** Sunday sermons in a row, under a title that drifts across the page. */
export default function Sermons({ sermons }: { sermons: Sermon[] }) {
  return (
    <section id="sermons" className={s.sermons} aria-labelledby="sermons-title">
      <h2 id="sermons-title" className="sr-only">
        Recent sermons
      </h2>
      {/* Two equal halves: the drift ends where the second one starts. */}
      <Drift className={`${s.title} ${playfair.className}`}>
        {[1, 2, 3, 4].map((n) => (
          <span key={n}>
            Recent sermons <i />
          </span>
        ))}
      </Drift>

      <SermonRow items={<Items sermons={sermons} />}>
        <p className={s.line}>There’s a word for you in what God is saying.</p>
        <a
          href={`${youtube}/videos`}
          target="_blank"
          rel="noopener"
          className={`ink ${s.more}`}
        >
          View more on YouTube <Chevron />
        </a>
      </SermonRow>
    </section>
  );
}

const Items = ({ sermons }: { sermons: Sermon[] }) => (
  <>
    {sermons.map(({ id, title, preacher, date, image }) => (
      <li key={id} className={s.sermon} data-sermon="">
        <div className={s.picture} data-reveal="image">
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 767px) 85vw, (max-width: 991px) 45vw, 30vw"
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
      </li>
    ))}
  </>
);
