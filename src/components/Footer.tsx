import type { ReactNode } from "react";
import { site } from "@/lib/site";
import { BackToTop, Drift, PageLink, Year } from "./FooterEnd";
import Reveals from "./Reveals";
import s from "./Footer.module.css";

const { email, phones, address, map } = site.contact;

/** Closes every page: an invitation and our links, over the church's name
    drifting past in giant faded letters. */
export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.main}>
        <div className={s.invite} data-reveal-each="">
          <h2 className={s.title}>There is a place for you here.</h2>
          <p>
            A church for all, where no one is left behind. Join us in person in
            Yaba, or online from wherever you are.
          </p>
          <div className={s.pill}>
            <a href={site.joinOnline} target="_blank" rel="noopener">
              Join online
            </a>
            <a
              href={map}
              target="_blank"
              rel="noopener"
              className={`ink ${s.visit}`}
            >
              Get directions
            </a>
          </div>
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
          <div>
            <h2 className={s.heading}>Follow us</h2>
            <Links>
              {site.socials.map(({ label, href }) => (
                <li key={label}>
                  <Item href={href} text={label} newTab />
                </li>
              ))}
            </Links>
          </div>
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

/** A link whose text rolls up on hover, its double following from below. */
function Item({
  href,
  text,
  newTab,
}: {
  href: string;
  text: string;
  newTab?: boolean;
}) {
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
    <a
      href={href}
      className={s.link}
      {...(newTab && { target: "_blank", rel: "noopener" })}
    >
      {inside}
    </a>
  );
}
