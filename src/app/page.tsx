import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Intro />
      </main>
      <Footer ground="dark" />
    </>
  );
}
