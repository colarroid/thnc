import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import PageHead from "@/components/PageHead";
import SiteHeader from "@/components/SiteHeader";
import { bioPath, ministers } from "@/lib/ministers";
import { site } from "@/lib/site";
import s from "./PastorPage.module.css";

const withBios = ministers.filter((m) => m.bio);

function find(slug: string) {
  const person = withBios.find((m) => m.slug === slug);
  if (!person) throw new Error(`No bio for ${slug} in ministers.ts`);
  return person;
}

export function pastorMetadata(slug: string): Metadata {
  const { name, role, photo, bio } = find(slug);
  const title = `${name}, ${role} | ${site.name}`;
  const description = bio![0];
  return {
    title,
    description,
    openGraph: { type: "profile", title, description, images: [photo] },
  };
}

/** A senior pastor's own page: portrait beside the bio. */
export default function PastorPage({ slug }: { slug: string }) {
  const { name, role, photo, bio } = find(slug);
  const others = withBios.filter((m) => m.slug !== slug);

  return (
    <>
      <SiteHeader />
      <main className={s.page}>
        <PageHead title={name} intro={role} />
        <div className={s.inner}>
          <div className={s.side}>
            <Link href="/leadership" className={s.back}>
              <Chevron back />
              Leadership
            </Link>
            <div className={s.photo} data-reveal="image">
              <Image
                src={photo}
                alt={`Portrait of ${name}`}
                fill
                sizes="(max-width: 767px) 92vw, (max-width: 991px) 30vw, 27vw"
                loading="eager"
              />
            </div>
          </div>
          <div className={s.text} data-reveal-each="">
            {bio!.map((p) => (
              // *Asterisks* mark a title in italics.
              <p key={p}>
                {p
                  .split("*")
                  .map((t, i) => (i % 2 ? <cite key={i}>{t}</cite> : t))}
              </p>
            ))}
            {others.map((m) => (
              <Link key={m.name} href={bioPath(m)!} className={s.next}>
                <span>
                  <span className={s.nextLabel}>Also {m.role}</span>
                  <span className={s.nextName}>{m.name}</span>
                </span>
                <Chevron />
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

const Chevron = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 8 14" fill="none" stroke="currentColor" aria-hidden="true">
    <path d={back ? "M7 1 1 7l6 6" : "m1 1 6 6-6 6"} strokeWidth="1.5" />
  </svg>
);
