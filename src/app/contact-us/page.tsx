import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import GiveBanner from "@/components/GiveBanner";
import SiteHeader from "@/components/SiteHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Contact Us | ${site.name}`,
  description: `Send ${site.name} a message, call us, or find out where we meet.`,
};

export default function ContactUs() {
  return (
    <>
      <SiteHeader />
      <main>
        <ContactForm />
        <GiveBanner spaced />
      </main>
      <Footer />
    </>
  );
}
