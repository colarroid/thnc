import type { Metadata, Viewport } from "next";
import Link from "next/link";
import CopyNumber from "@/components/CopyNumber";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { accounts, bank } from "@/lib/giving";
import { site } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `Give | ${site.name}`,
  description: `Give to ${site.name} by bank transfer in naira, dollars, euros or pounds.`,
};

export const viewport: Viewport = { themeColor: "#f6f2ee" };

export default function Give() {
  return (
    <>
      <main data-theme="light">
        <SiteHeader light />
        <section className={s.give} aria-labelledby="give-title">
          <h1 id="give-title" className={s.title}>
            <span>Your giving helps carry hope further</span>
          </h1>

          <ul className={s.accounts}>
            {accounts.map(({ name, number, currency, spoken }) => (
              <li key={number} className={s.account}>
                <div className={s.row}>
                  <div className={s.details}>
                    <h2 className={s.name}>{name}</h2>
                    <p className={s.bank}>{bank}</p>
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
      </main>
      <Footer />
    </>
  );
}
