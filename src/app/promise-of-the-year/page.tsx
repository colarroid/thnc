import type { Metadata } from "next";
import Words from "@/components/Words";
import Footer from "@/components/Footer";
import HarvestArt from "@/components/HarvestArt";
import { PromiseRequest, RequestButton } from "@/components/PromiseRequest";
import SiteHeader from "@/components/SiteHeader";
import header from "@/components/Hero.module.css";
import { site } from "@/lib/site";
import { yearTheme } from "@/lib/yearTheme";
import s from "./page.module.css";

const { year, title, scriptures } = yearTheme;

export const metadata: Metadata = {
  title: `${year}: ${title} | ${site.name}`,
  description: `${title} is the ${year} theme of ${site.name}. Read the scriptures for the year and pick your own promise.`,
};

export default function PromiseOfTheYear() {
  return (
    <PromiseRequest year={year}>
      <SiteHeader action={<RequestButton className={header.edgeLink} />} />
      <main className={s.page}>
        {/* The year's artwork, its lettering growing in. Wide screens get it with
            the scenery carried out to both sides; upright ones, as drawn. */}
        <section className={s.hero} aria-labelledby="year-title">
          <h1 id="year-title" className="sr-only">
            {year}: {title}. {scriptures.map((v) => v.reference).join(", ")}
          </h1>
          <HarvestArt shape="wide" />
          <HarvestArt shape="tall" />
          <div className={s.shade} />

          <div className={s.heroText} data-reveal-each="">
            <p className={s.heroLine}>Promise of the year</p>
            <RequestButton className={`ink ${s.button}`} />
          </div>
        </section>

        <section className={s.word} aria-labelledby="word-title">
          <h2 id="word-title" className={s.label} data-reveal="">
            The word for {year}
          </h2>
          <div className={s.verses}>
            {scriptures.map((v) => (
              <figure key={v.reference} className={s.verse}>
                <blockquote data-reveal="lines">
                  <Words>{v.text}</Words>
                </blockquote>
                <figcaption data-reveal="">{v.reference}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </PromiseRequest>
  );
}
