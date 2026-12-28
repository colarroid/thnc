import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import s from "./page.module.css";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Intro />

        {/* The light section. The rest of the page comes next. */}
        <section className={s.next} aria-labelledby="next-title">
          <p className={s.kicker}>Welcome home</p>
          <h2 id="next-title" className={s.title}>
            The rest of the page is coming next.
          </h2>
        </section>
      </main>
      <Footer />
    </>
  );
}
