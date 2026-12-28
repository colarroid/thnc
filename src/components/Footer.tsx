import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { BackToTop, PageLink, Year } from "./FooterEnd";
import Reveals from "./Reveals";
import s from "./Footer.module.css";

const { email, phones, address, map } = site.contact;

const ICONS = {
  mail: "M2 4.5h16v11H2zM2 5l8 6 8-6",
  phone:
    "M4 2.5h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3A1.5 1.5 0 0 1 16 17.5 13.5 13.5 0 0 1 2.5 4 1.5 1.5 0 0 1 4 2.500Z",
  pin: "M10 18s6-5.2 6-10A6 6 0 0 0 4 8c0 4.8 6 10 6 10ZM10 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
};

/** The dark card that closes every page. "ground" is the page behind it. */
export default function Footer({
  ground = "paper",
}: {
  ground?: "paper" | "dark";
}) {
  return (
    <footer className={`${s.footer} ${ground === "dark" ? s.onDark : ""}`}>
      <div className={s.card}>
        <div className={s.main} data-reveal-each="">
          <div className={s.brand}>
            <Link href="/" className={s.logo} aria-label={`${site.name}, home`}>
              <Image
                src="/brand/hn-logo.png"
                alt=""
                width={440}
                height={220}
                sizes="160px"
              />
            </Link>
            <p className={s.line}>
              A church for all, where no one is left behind.
            </p>
          </div>

          <div className={s.contact}>
            <h2 className={s.heading}>Contact</h2>
            <ul className={s.links}>
              <li>
                <Item href={`mailto:${email}`} icon="mail" text={email} />
              </li>
              {phones.map((phone) => (
                <li key={phone}>
                  <Item
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    icon="phone"
                    text={phone}
                  />
                </li>
              ))}
              <li>
                <a
                  href={map}
                  target="_blank"
                  rel="noopener"
                  className={`${s.link} ${s.address}`}
                >
                  <Icon name="pin" />
                  <span>{address}</span>
                </a>
              </li>
            </ul>
          </div>

          <nav className={s.nav} aria-label="Footer">
            <h2 className={s.heading}>Navigation</h2>
            <ul className={s.links}>
              {site.menu.map(({ label, href }) => (
                <li key={label}>
                  <Item href={href} text={label} />
                </li>
              ))}
            </ul>
          </nav>

          <div className={s.socials}>
            <h2 className={s.heading}>Socials</h2>
            <ul className={s.links}>
              {site.socials.map(({ label, href }) => (
                <li key={label}>
                  <Item href={href} text={label} newTab />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={s.end}>
          <p>
            © <Year /> {site.name}. All rights reserved.
          </p>
          <BackToTop className={s.top} />
        </div>
      </div>
      <Reveals />
    </footer>
  );
}

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      className={s.icon}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/** A link whose text rolls up on hover, its double following from below. */
function Item({
  href,
  text,
  icon,
  newTab,
}: {
  href: string;
  text: string;
  icon?: keyof typeof ICONS;
  newTab?: boolean;
}) {
  const inside = (
    <>
      {icon && <Icon name={icon} />}
      <span className={s.roll} data-text={text}>
        <span>{text}</span>
      </span>
    </>
  );
  return href.startsWith("/") ? (
    <PageLink href={href} className={s.link}>
      {inside}
    </PageLink>
  ) : (
    <a
      href={href}
      className={s.link}
      {...(newTab && { target: "_blank", rel: "noopener" })}
    >
      {inside}
    </a>
  );
}
