import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CopyNumber from "@/components/CopyNumber";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import PayOnline from "@/components/PayOnline";
import SiteHeader from "@/components/SiteHeader";
import { accounts, bank } from "@/lib/giving";
import { site } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `Give | ${site.name}`,
  description: `Give to ${site.name} by bank transfer in naira, dollars, euros or pounds.`,
};

export default function Give() {
  return (
    <>
      <SiteHeader />
      <main>
        <GlowHero
          status="Give under a minute."
          lines={["Your giving", "helps carry", "hope further"]}
        >
          <PayOnline />
          <Link className={`ink ${h.button}`} href="/contact-us">
            Ask a Question <Chevron />
          </Link>
        </GlowHero>

        <div data-theme="light" className={s.page}>
          <section
            id="accounts"
            className={s.give}
            aria-labelledby="accounts-title"
          >
            <h2 id="accounts-title" className={s.label}>
              Bank accounts
            </h2>

            <ul className={s.accounts}>
              {accounts.map(({ name, number, currency, spoken }) => (
                <li key={number} className={s.account}>
                  <div className={s.row}>
                    <Image
                      className={s.bank}
                      src="/images/providus-bank.webp"
                      alt={bank}
                      width={480}
                      height={400}
                      quality={90}
                      sizes="130px"
                    />
                    <div className={s.details}>
                      <h3 className={s.name}>{name}</h3>
                      <p className={s.number}>
                        <span>{number}</span>
                        <CopyNumber
                          className={s.copy}
                          number={number}
                          label={`${name}, ${currency}`}
                        />
                      </p>
                    </div>
                    <p className={s.currency}>
                      <span aria-hidden="true">{currency}</span>
                      <span className="sr-only">{spoken}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <p className={s.help}>
              Have a question about giving?{" "}
              <Link href="/contact-us">Contact us</Link>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
