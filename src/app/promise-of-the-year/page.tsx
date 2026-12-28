import type { Metadata } from "next";
import Image from "next/image";
import Footer from "@/components/Footer";
import { PromiseRequest, RequestButton } from "@/components/PromiseRequest";
import SiteHeader from "@/components/SiteHeader";
import header from "@/components/Hero.module.css";
import { site } from "@/lib/site";
import { yearTheme } from "@/lib/yearTheme";
import s from "./page.module.css";

const { year, title, scriptures } = yearTheme;

export const metadata: Metadata = {
  title: `${year}: ${title} | ${site.name}`,
  description: `${title} is the ${year} theme of ${site.name}. Read the scriptures for the year and request your own promise.`,
};

export default function PromiseOfTheYear() {
  return (
    <PromiseRequest year={year}>
      <SiteHeader action={<RequestButton className={header.edgeLink} />} />
      <main>
        {/* The year's artwork, lettering and all. Wide screens get it with
            the scenery carried out to both sides; upright ones, as drawn. */}
        <section className={s.hero} aria-labelledby="year-title">
          <h1 id="year-title" className="sr-only">
            {year}: {title}. {scriptures.map((v) => v.reference).join(", ")}
          </h1>
          <div className={s.wide}>
            <Image
              src="/images/promise/harvest-scene.jpg"
              alt=""
              fill
              sizes="(max-width: 991px) 1px, 240vh"
              loading="eager"
            />
          </div>
          <div className={s.tall}>
            <Image
              src="/images/promise/harvest.jpg"
              alt=""
              width={1600}
              height={2030}
              sizes="(max-width: 991px) 100vw, 1px"
              loading="eager"
            />
          </div>
          <div className={s.shade} />

          <div className={s.heroText}>
            <p className={s.heroLine}>Our promise for the year</p>
            <RequestButton className={s.button} />
          </div>
        </section>

        <section className={s.word} aria-labelledby="word-title">
          <h2 id="word-title" className={s.label}>
            / The word for {year}
          </h2>
          <div className={s.verses}>
            {scriptures.map((v) => (
              <figure key={v.reference} className={s.verse}>
                <blockquote>{v.text}</blockquote>
                <figcaption>{v.reference}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
      <Footer ground="dark" />
    </PromiseRequest>
  );
}
