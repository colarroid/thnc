import type { Metadata } from "next";
import Footer from "@/components/Footer";
import GlowHero from "@/components/GlowHero";
import h from "@/components/Hero.module.css";
import { Chevron } from "@/components/heroButton";
import SiteHeader from "@/components/SiteHeader";
import TeamNav from "@/components/TeamNav";
import TeamRow from "@/components/TeamRow";
import { teams } from "@/lib/ministers";
import { site } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: `Leadership | ${site.name}`,
  description: `Meet the pastors who lead ${site.name}.`,
};

export default function Leadership() {
  return (
    <>
      <SiteHeader />
      <main className={s.page}>
        <GlowHero
          status="Meet the pastors who lead and serve"
          lines={["Leadership"]}
        >
          {teams.map(({ id, name }, i) => (
            <a
              key={id}
              className={`ink ${h.button} ${i === 0 ? h.solid : ""}`}
              href={`#${id}`}
            >
              {name} <Chevron />
            </a>
          ))}
        </GlowHero>
        <TeamNav teams={teams.map(({ id, name }) => ({ id, name }))} />
        {teams.map((team) => (
          <TeamRow key={team.id} team={team} />
        ))}
      </main>
      <Footer />
    </>
  );
}
