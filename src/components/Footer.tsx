import type { ReactNode } from "react";
import { isOff, site } from "@/lib/site";
import { BackToTop, Drift, PageLink, Year } from "./FooterEnd";
import Newsletter from "./Newsletter";
import Reveals from "./Reveals";
import SocialIcon from "./SocialIcon";
import Words from "./Words";
import s from "./Footer.module.css";

const { email, phones, address } = site.contact;

/** Closes every page: the newsletter and our links, over the church's name
    drifting past in giant faded letters. */
export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.main}>
        <div className={s.invite} data-reveal-each="">
          <h2 className={s.title} data-reveal="lines">
            <Words>Sign Up for Our Newsletter</Words>
          </h2>
          <p>
            A church for all, where no one is left behind. Get news, events and
            encouragement from us in your inbox.
          </p>
          <Newsletter />
          <ul className={s.socials}>
            {site.socials.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  aria-label={label}
                >
                  <SocialIcon label={label} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.columns} data-reveal-each="">
          <nav aria-label="Footer">
            <h2 className={s.heading}>Explore</h2>
            <Links wide>
              {site.menu.map(({ label, href }) => (
                <li key={label}>
                  <Item href={href} text={label} />
                </li>
              ))}
            </Links>
          </nav>
          <div className={s.contact}>
            <h2 className={s.heading}>Contact us</h2>
            <Links>
              <li>
                <Item href={`mailto:${email}`} text={email} />
              </li>
              {phones.map((phone) => (
                <li key={phone}>
                  <Item
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    text={phone}
                  />
                </li>
              ))}
              <li>
                <address className={s.address}>{address}</address>
              </li>
            </Links>
          </div>
        </div>
      </div>

      <Drift className={s.drift}>
        {/* Twice, so it runs on without a seam. */}
        <span>{site.name}</span>
        <span>{site.name}</span>
      </Drift>

      <div className={s.end}>
        <p>
          © <Year /> {site.name}
        </p>
        <BackToTop className={s.top} />
      </div>
      <Reveals />
    </footer>
  );
}

const Links = ({
  wide = false,
  children,
}: {
  wide?: boolean;
  children: ReactNode;
}) => <ul className={`${s.links} ${wide ? s.wide : ""}`}>{children}</ul>;

/** A link whose text rolls up on hover, its double following from below.
    One that is switched off is plain, greyed text. */
function Item({ href, text }: { href: string; text: string }) {
  if (isOff(href))
    return (
      <a role="link" aria-disabled="true" className={s.off}>
        {text}
      </a>
    );

  const inside = (
    <span className={s.roll} data-text={text}>
      <span>{text}</span>
    </span>
  );
  return href.startsWith("/") ? (
    <PageLink href={href} className={s.link}>
      {inside}
    </PageLink>
  ) : (
    <a href={href} className={s.link}>
      {inside}
    </a>
  );
}
