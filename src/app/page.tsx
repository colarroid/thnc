import Hero from "@/components/Hero";
import s from "./page.module.css";

export default function Home() {
  return (
    <main>
      <Hero />

      {/* Where "Scroll down to discover" lands. The rest of the page comes next. */}
      <section id="discover" className={s.next} aria-labelledby="discover-title">
        <p className={s.kicker}>Welcome home</p>
        <h2 id="discover-title" className={s.title}>
          The rest of the page is coming next.
        </h2>
      </section>
    </main>
  );
}
