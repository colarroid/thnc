import Hero from "@/components/Hero";
import s from "./page.module.css";

export default function Home() {
  return (
    <main>
      {/* The hero holds the opening and the introduction. */}
      <Hero />

      {/* The light section after the hero. The rest of the page comes next. */}
      <section className={s.next} aria-labelledby="next-title">
        <p className={s.kicker}>Welcome home</p>
        <h2 id="next-title" className={s.title}>
          The rest of the page is coming next.
        </h2>
      </section>
    </main>
  );
}
