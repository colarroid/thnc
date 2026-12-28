import type { Metadata } from "next";
import ContactLetter from "@/components/ContactLetter";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { site } from "@/lib/site";
import s from "./page.module.css";

const { email, phones, address, map } = site.contact;

export const metadata: Metadata = {
  title: `Contact Us | ${site.name}`,
  description: `Send ${site.name} a message, call us, or find out where we meet.`,
};

export default function ContactUs() {
  return (
    <>
      <SiteHeader />
      <main>
        <ContactLetter />
        <section
          className={s.info}
          aria-label="Contact details"
          data-reveal-each=""
        >
          <div>
            <h2 className={s.heading}>Contact Us</h2>
            <dl className={s.details}>
              <dt>Phone</dt>
              {phones.map((phone) => (
                <dd key={phone}>
                  <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
                </dd>
              ))}
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${email}`}>{email}</a>
              </dd>
              <dt>Location</dt>
              <dd className={s.address}>{address}</dd>
            </dl>
          </div>
          <div>
            <h2 className={s.heading}>Visit Us</h2>
            <p className={s.line}>
              Join us in person. Find your way to where we meet in Yaba.
            </p>
            <a
              className={`ink ${s.button}`}
              href={map}
              target="_blank"
              rel="noopener"
            >
              Get Directions
              <svg
                viewBox="0 0 8 14"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path d="m1 1 6 6-6 6" strokeWidth="1.8" />
              </svg>
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
