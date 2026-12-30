import type { Metadata } from "next";
import { Anton, Manrope } from "next/font/google";
import Image from "next/image";
import type { ReactNode } from "react";
import Words from "@/components/Words";
import Footer from "@/components/Footer";
import SchIcon, { type IconName } from "@/components/SchIcon";
import ScholarshipChecker, {
  CheckButton,
} from "@/components/ScholarshipChecker";
import ScholarshipDocs from "@/components/ScholarshipDocs";
import ScholarshipFaq from "@/components/ScholarshipFaq";
import ScholarshipHero from "@/components/ScholarshipHero";
import SiteHeader from "@/components/SiteHeader";
import TeamNav from "@/components/TeamNav";
import { scholarship } from "@/lib/scholarship";
import { site } from "@/lib/site";
import "./scholarship.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
// Only for the ₦ sign, which Schabo doesn't have.
const anton = Anton({
  subsets: ["latin-ext"],
  weight: "400",
  variable: "--font-anton",
  preload: false,
});

const { open, session, form, tracks, steps, eligibility } = scholarship;
const { questions, scoring, opens, closes, terms } = scholarship;

export const metadata: Metadata = {
  title: `Scholarship ${session} | ${site.name}`,
  description: `A scholarship, discipleship and mentorship programme for University of Lagos students, from ${site.name}: school fees, laptops, and internship and mentorship.`,
};

const sections = [
  { id: "overview", name: "Overview" },
  { id: "about", name: "About" },
  { id: "offer", name: "What’s on offer" },
  { id: "how", name: "How it works" },
  { id: "who", name: "Who can apply" },
  { id: "before", name: "What you need" },
  { id: "choose", name: "How we choose" },
  { id: "dates", name: "Key dates" },
  { id: "terms", name: "Terms" },
  { id: "faq", name: "FAQ" },
];

const stepIcons: IconName[] = ["list", "form", "chat", "flag"];
const termIcons: IconName[] = ["people", "cap", "laptop", "brief"];
const two = (n: number) => String(n).padStart(2, "0");
const most = Math.max(...scoring.map((c) => c.points));

// Terms are numbered straight through, across the groups.
const termGroups = terms.map((t, i) => {
  const before = terms.slice(0, i).reduce((n, g) => n + g.items.length, 0);
  return { ...t, id: `terms-${i}`, icon: termIcons[i], before };
});

export default function Scholarship() {
  return (
    <>
      <SiteHeader />
      <main
        className={`scholarship-page ${manrope.variable} ${anton.variable}`}
      >
        <ScholarshipHero />
        <TeamNav label="On this page" teams={sections} />
        <div className="thnc-sch">
          <section
            className="sch-hero"
            id="overview"
            aria-label="The scholarship in brief"
          >
            <div className="sch-wrap">
              <div className="sch-hero__intro" data-reveal-each="">
                <p className="sch-lead">
                  A scholarship, discipleship and mentorship programme for the
                  University of Lagos students, from The Hope Nation Church.
                </p>
                <p>
                  We believe in investing in students and creating opportunities
                  for them to excel. This year, four students will receive
                  support towards their core school fees, up to ₦250,000 per
                  session, from 200L to their final year, alongside mentorship
                  and discipleship.
                </p>
              </div>
              <p className="sch-hero__stats" data-reveal="">
                <b>16 places</b>
                <i aria-hidden="true" />
                <b>3 ways to grow</b>
              </p>
              <div
                className="sch-offers"
                data-reveal=""
                role="region"
                aria-label="The three opportunities"
                tabIndex={0}
              >
                <Offer places={4} icon="cap" name="School fees">
                  <p>
                    Support towards core school fees, up to ₦250,000 every
                    session, from 200L to your final year.
                  </p>
                </Offer>
                <Offer places={2} icon="laptop" name="Laptops">
                  <p>
                    A brand-new laptop to support your academic work and
                    learning.
                  </p>
                </Offer>
                <Offer places={10} icon="brief" name="Internship & mentorship">
                  <p>
                    Develop practical skills and gain hands-on experience with
                    guidance from people working in the field.
                  </p>
                  <p className="sch-offer__label">Tracks</p>
                  <Tracks />
                </Offer>
              </div>
              <div className="sch-hero__foot" data-reveal="">
                <div className="sch-hero__meta">
                  <p>
                    Open to 100L and Direct Entry 200L students at the
                    University of Lagos, and 200L students at the College of
                    Medicine, University of Lagos.
                  </p>
                  <p>
                    Applications {open ? "open" : "opened"} {opens} and{" "}
                    {open ? "close" : "closed"} {closes} at 11:59pm.
                  </p>
                </div>
                <div className="sch-actions">
                  {open && <Apply />}
                  <CheckButton className="ink sch-btn sch-btn--ghost">
                    Check if you qualify
                  </CheckButton>
                </div>
              </div>
              <p className="sch-note" data-reveal="">
                <SchIcon name="shield" />
                <span>
                  <strong>Please note:</strong> The Hope Nation Church will
                  never ask you to pay any money to apply for or receive any
                  part of this scholarship.
                </span>
              </p>
            </div>
          </section>

          <section
            className="sch-sec sch-about"
            id="about"
            aria-labelledby="about-title"
          >
            <div className="sch-wrap sch-about__grid">
              <div className="sch-about__text" data-reveal-each="">
                <Title id="about" over="About the programme">
                  Every student is worthy of investment
                </Title>
                <p>
                  At The Hope Nation Church, we believe that every student is
                  worthy of investment and that God cares about every aspect of
                  their growth: their faith, character, gifts, and academic
                  journey. The Hope Nation Church Scholarship brings these
                  values together, creating opportunities for students to excel
                  academically, develop their potential, and grow into all that
                  God has called them to be.
                </p>
                <p>
                  This year, sixteen students will benefit from the programme.
                  Four will receive support towards their tuition fees, two will
                  receive laptops to support their academic pursuits, and ten
                  will participate in practical skills internships to develop
                  valuable experience and prepare for future opportunities. Each
                  student will also be paired with a mentor and discipler who
                  will walk alongside them, offering guidance, encouragement,
                  and spiritual support through regular meetings on campus.
                </p>
              </div>
              <figure className="sch-about__photo">
                <Image
                  src="/images/scholarship/community.webp"
                  data-reveal="image"
                  width={1400}
                  height={890}
                  sizes="(max-width: 1024px) 92vw, 45vw"
                  alt="A group of smiling young people standing close together for a photo in a bright room."
                />
              </figure>
            </div>
          </section>

          <section
            className="sch-sec sch-sec--soft"
            id="offer"
            aria-labelledby="offer-title"
          >
            <div className="sch-wrap">
              <Title id="offer" reveal over="Three ways to grow">
                What’s on offer
              </Title>
              <div className="sch-bento" data-reveal-each="">
                <article className="sch-feature">
                  <BentoHead places={4} icon="cap" name="School fees" red />
                  <div className="sch-feature__figure">
                    <span className="sch-feature__pre">Up to</span>
                    <span className="sch-feature__amount">
                      <span className="sch-naira">₦</span>250,000
                    </span>
                    <span className="sch-feature__post">
                      per session, from 200L to your final year
                    </span>
                  </div>
                  <ul className="sch-ticks sch-ticks--light">
                    <li>Core school fees, up to ₦250,000 per session</li>
                    <li>
                      Every session from 200L until your final year (400L or
                      500L, depending on your course)
                    </li>
                    <li>
                      Paid directly to the University of Lagos at the start of
                      each session
                    </li>
                    <li>
                      At least one of the four places will go to a Medilag
                      student
                    </li>
                  </ul>
                  <p className="sch-feature__note">
                    The school fees award does not cover accommodation, books,
                    feeding or any other costs. It is not paid in cash and
                    cannot be transferred.
                  </p>
                  <div className="sch-feature__box">
                    <h4>Keeping your school fees award.</h4>
                    <p>It is renewed each session as long as you:</p>
                    <div className="sch-feature__keep">
                      <div>
                        <span>3.80</span>
                        <p>
                          keep a CGPA of at least{" "}
                          <strong>3.80 out of 5.00</strong>, and
                        </p>
                      </div>
                      <div>
                        <span className="sch-feature__keepicon">
                          <SchIcon name="people" />
                        </span>
                        <p>meet with your mentor and discipler as scheduled.</p>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="sch-bento__card">
                  <BentoHead places={2} icon="laptop" name="Laptops" />
                  <ul className="sch-ticks">
                    <li>A brand-new laptop, yours to keep</li>
                    <li>
                      For students who don’t have a laptop of their own and need
                      one for their studies
                    </li>
                  </ul>
                </article>

                <article className="sch-bento__card">
                  <BentoHead
                    places={10}
                    icon="brief"
                    name="Internship and mentorship"
                  />
                  <p className="sch-card__label">Six tracks</p>
                  <Tracks dark />
                  <ul className="sch-ticks">
                    <li>Duration: one academic year</li>
                    <li>
                      Learn hands-on, with guidance from people working in the
                      field
                    </li>
                  </ul>
                </article>
              </div>
              <div className="sch-band" data-reveal="">
                <span className="sch-band__icon">
                  <SchIcon name="people" />
                </span>
                <p>
                  <strong>Every recipient gets a mentor and discipler,</strong>{" "}
                  who meets with them for regular reviews within the school
                  compound.
                </p>
              </div>
            </div>
          </section>

          <section
            className="sch-sec sch-sec--dark"
            id="how"
            aria-labelledby="how-title"
          >
            <div className="sch-wrap">
              <Title id="how" reveal over="Four steps">
                How it works
              </Title>
              <ol className="sch-steps" data-reveal-each="">
                {steps.map((step, i) => (
                  <li key={step.name}>
                    <span className="sch-steps__num" aria-hidden="true">
                      {two(i + 1)}
                    </span>
                    <span className="sch-steps__icon">
                      <SchIcon name={stepIcons[i]} />
                    </span>
                    <h3>{step.name}.</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="sch-sec" id="who" aria-labelledby="who-title">
            <div className="sch-wrap sch-split">
              <div className="sch-split__head" data-reveal-each="">
                <Title id="who" over="Eligibility">
                  Who can apply
                </Title>
                <p>You can apply if you can tick all of these:</p>
                <CheckButton className="ink sch-btn sch-btn--dark">
                  Check if you qualify
                </CheckButton>
              </div>
              <ul className="sch-checklist" data-reveal-each="">
                {eligibility.map((item) => (
                  <li key={item}>
                    <SchIcon name="check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            className="sch-sec sch-sec--soft"
            id="before"
            aria-labelledby="before-title"
          >
            <div className="sch-wrap">
              <div className="sch-headrow" data-reveal="">
                <div>
                  <Title id="before" over="Get ready">
                    What you need before you start
                  </Title>
                </div>
                <p className="sch-headrow__intro">
                  Please have the following documents ready on your phone or
                  computer. Each file should be a clear photo or PDF, no larger
                  than 10MB.
                </p>
              </div>
              <div data-reveal="">
                <ScholarshipDocs />
              </div>
              <div className="sch-prep">
                <div className="sch-prep__head" data-reveal="">
                  <h3 className="sch-h3">Three short questions to prepare</h3>
                  <p>
                    You can prepare your responses in advance and paste them
                    into the application.
                  </p>
                </div>
                <ol className="sch-qcards" data-reveal-each="">
                  {questions.map((q, i) => (
                    <li key={q.text}>
                      <span className="sch-qcards__num" aria-hidden="true">
                        {two(i + 1)}
                      </span>
                      <p>{q.text}</p>
                      <span className="sch-qcards__words">
                        (about {q.words} words)
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section
            className="sch-sec"
            id="choose"
            aria-labelledby="choose-title"
          >
            <div className="sch-wrap">
              <div className="sch-headrow sch-headrow--stack" data-reveal="">
                <div>
                  <Title id="choose" over="Selection">
                    How we choose
                  </Title>
                </div>
                <div className="sch-headrow__intro">
                  <p>
                    Every application is reviewed and scored by a panel that
                    includes people from outside The Hope Nation Church. Any
                    panel member who knows an applicant personally will step
                    aside from reviewing that application.
                  </p>
                  <p>
                    Each student can receive only one award. If you apply for
                    more than one opportunity, the panel will consider your
                    choices in the order you ranked them.
                  </p>
                </div>
              </div>
              <div className="sch-choose" data-reveal-each="">
                <article className="sch-score" aria-labelledby="score-title">
                  <header className="sch-score__head">
                    <span className="sch-card__icon sch-card__icon--red">
                      <SchIcon name="cap" />
                    </span>
                    <div>
                      <h3 id="score-title">School fees</h3>
                      <p>How school fees applications are scored</p>
                    </div>
                  </header>
                  <ul className="sch-bars">
                    {scoring.map((c) => (
                      <li key={c.name}>
                        <div className="sch-bars__row">
                          <span>
                            {c.name} {c.detail && <small>({c.detail})</small>}
                          </span>
                          <b>{c.points}</b>
                        </div>
                        <i aria-hidden="true">
                          <i
                            data-reveal="grow"
                            style={{ width: `${(c.points / most) * 100}%` }}
                          />
                        </i>
                      </li>
                    ))}
                  </ul>
                  <div className="sch-score__total">
                    <span>Total</span>
                    <b>100</b>
                    <span className="sch-score__unit">points</span>
                  </div>
                </article>
                <div className="sch-choose__side">
                  <Choice icon="laptop" name="Laptops">
                    Laptop awards are based on need and the applicant’s ability
                    to demonstrate how a laptop would support their studies.
                  </Choice>
                  <Choice icon="brief" name="Internship and mentorship">
                    Internship places are awarded based on interest, commitment,
                    and potential in the chosen track.
                  </Choice>
                </div>
              </div>
              <div className="sch-band sch-band--light" data-reveal="">
                <span className="sch-band__icon">
                  <SchIcon name="chat" />
                </span>
                <p>
                  Shortlisted applicants will be invited to a short meeting to
                  present their original documents and discuss the programme.
                  Both referees will also be contacted.
                </p>
              </div>
            </div>
          </section>

          <section
            className="sch-sec sch-sec--dark sch-dates"
            id="dates"
            aria-labelledby="dates-title"
          >
            <div className="sch-wrap">
              <Title id="dates" reveal over="Mark your calendar">
                Key dates
              </Title>
              <ol className="sch-timeline" data-reveal-each="">
                <li>
                  <p className="sch-timeline__stage">
                    Applications {open ? "open" : "opened"}
                  </p>
                  <p className="sch-timeline__date">{opens}</p>
                </li>
                <li>
                  <p className="sch-timeline__stage">
                    Applications {open ? "close" : "closed"}
                  </p>
                  <p className="sch-timeline__date">{closes}, 11:59pm</p>
                </li>
              </ol>
              <p className="sch-muted">
                Shortlisted applicants will be contacted by phone.
              </p>
            </div>
          </section>

          <section
            className="sch-sec sch-sec--soft"
            id="terms"
            aria-labelledby="terms-title"
          >
            <div className="sch-wrap sch-terms-grid">
              <div className="sch-terms-grid__head" data-reveal="">
                <Title id="terms" over="The fine print">
                  Terms and conditions
                </Title>
                <nav className="sch-jump" aria-label="Terms sections">
                  {termGroups.map((t) => (
                    <a key={t.id} href={`#${t.id}`}>
                      <span>
                        {two(t.before + 1)}
                        {t.items.length > 1 &&
                          `\u00a0–\u00a0${two(t.before + t.items.length)}`}
                      </span>
                      {t.group}
                    </a>
                  ))}
                </nav>
              </div>
              <div className="sch-terms-list" data-reveal-each="">
                {termGroups.slice(0, 2).map((t) => (
                  <Terms key={t.id} {...t} />
                ))}
                <div className="sch-tcard-row">
                  {termGroups.slice(2).map((t) => (
                    <Terms key={t.id} {...t} />
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section
            className="sch-sec sch-faq-sec"
            id="faq"
            aria-labelledby="faq-title"
          >
            <div className="sch-wrap">
              <div className="sch-faq-head" data-reveal-each="">
                <p className="sch-pill">FAQ</p>
                <h2 className="sch-h2" id="faq-title" data-reveal="lines">
                  <Words>Frequently asked questions</Words>
                </h2>
                <p className="sch-faq-head__lead">
                  Everything students ask before applying. Can’t find your
                  answer? Email{" "}
                  <a href={`mailto:${site.contact.email}`}>
                    {site.contact.email}
                  </a>
                  .
                </p>
              </div>
              <div data-reveal="">
                <ScholarshipFaq />
              </div>
            </div>
          </section>

          <section className="sch-sec sch-cta" aria-labelledby="cta-title">
            <div className="sch-wrap" data-reveal-each="">
              {open ? (
                <>
                  <h2 className="sch-cta__title" id="cta-title">
                    Ready? It takes about <span>15 minutes.</span>
                  </h2>
                  <div className="sch-actions sch-actions--center">
                    <Apply />
                  </div>
                </>
              ) : (
                <>
                  <h2 className="sch-cta__title" id="cta-title">
                    Applications are now <span>closed</span>
                  </h2>
                  <p className="sch-muted sch-center">
                    Applications for The Hope Nation Church Scholarship{" "}
                    {session} are now closed. Shortlisted applicants will be
                    contacted by phone.
                  </p>
                </>
              )}
            </div>
          </section>

          <ScholarshipChecker />
        </div>
      </main>
      <Footer />
    </>
  );
}

function Title({
  id,
  over,
  reveal,
  children,
}: {
  id: string;
  over: string;
  reveal?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <p className="sch-eyebrow" data-reveal={reveal ? "" : undefined}>
        {over}
      </p>
      <h2
        className="sch-h2"
        id={`${id}-title`}
        data-reveal={
          typeof children === "string" ? "lines" : reveal ? "" : undefined
        }
      >
        {typeof children === "string" ? <Words>{children}</Words> : children}
      </h2>
    </>
  );
}

const Apply = () => (
  <a className="ink sch-btn sch-btn--primary" href={form}>
    Apply now
  </a>
);

const Tracks = ({ dark = false }: { dark?: boolean }) => (
  <ul className={`sch-tags ${dark ? "sch-tags--dark" : ""}`}>
    {tracks.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

type Award = { places: number; icon: IconName; name: string };

function Offer({
  places,
  icon,
  name,
  children,
}: Award & { children: ReactNode }) {
  return (
    <article className="sch-offer">
      <div className="sch-offer__top">
        <div className="sch-offer__count">
          <span>{places}</span>
          <span>places</span>
        </div>
        <SchIcon name={icon} className="sch-offer__icon" />
      </div>
      <h2>{name}</h2>
      {children}
    </article>
  );
}

function BentoHead({ places, icon, name, red }: Award & { red?: boolean }) {
  return (
    <header className="sch-bento__head">
      <span className={`sch-card__icon ${red ? "sch-card__icon--red" : ""}`}>
        <SchIcon name={icon} />
      </span>
      <div>
        <h3>{name}</h3>
        <p>{places} places</p>
      </div>
      <span className="sch-bento__num" aria-hidden="true">
        {two(places)}
      </span>
    </header>
  );
}

function Choice({
  icon,
  name,
  children,
}: {
  icon: IconName;
  name: string;
  children: ReactNode;
}) {
  return (
    <article className="sch-card sch-card--flat">
      <header className="sch-card__head">
        <span className="sch-card__icon">
          <SchIcon name={icon} />
        </span>
        <h3>{name}</h3>
      </header>
      <p>{children}</p>
    </article>
  );
}

function Terms({
  id,
  icon,
  group,
  items,
  before,
}: (typeof termGroups)[number]) {
  return (
    <div className="sch-tcard" id={id}>
      <h3>
        <span className="sch-tcard__icon">
          <SchIcon name={icon} />
        </span>
        {group}
      </h3>
      <ol
        className="sch-terms"
        start={before + 1}
        style={{ counterReset: `t ${before}` }}
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </div>
  );
}
