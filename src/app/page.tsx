import Hero from "@/components/Hero";
import Ministers from "@/components/Ministers";
import s from "./page.module.css";

export default function Home() {
  return (
    <main>
      {/* The hero holds the opening and the introduction. */}
      <Hero />

      <Ministers />

      {/* The light section. The rest of the page comes next. */}
      <section className={s.next} aria-labelledby="next-title">
        <p className={s.kicker}>Welcome home</p>
        <h2 id="next-title" className={s.title}>
          The rest of the page is coming next.
        </h2>
      </section>
    </main>
  );
}
