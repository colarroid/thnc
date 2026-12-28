import Footer from "@/components/Footer";
import Gather from "@/components/Gather";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Intro />
        <Gather />
      </main>
      <Footer />
    </>
  );
}
