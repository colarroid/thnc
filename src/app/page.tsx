import type { Viewport } from "next";
import Belong from "@/components/Belong";
import ComingUp from "@/components/ComingUp";
import Footer from "@/components/Footer";
import Gather from "@/components/Gather";
import GiveBanner from "@/components/GiveBanner";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";

export const viewport: Viewport = { themeColor: "#f6f2ee" };

/** On warm paper, header and menu included; only the footer is dark. */
export default function Home() {
  return (
    <>
      <main data-theme="light">
        <Hero />
        <Intro />
        <Gather />
        <Belong />
        <ComingUp />
        <GiveBanner />
      </main>
      <Footer />
    </>
  );
}
