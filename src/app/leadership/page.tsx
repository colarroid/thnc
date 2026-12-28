import type { Metadata } from "next";
import Footer from "@/components/Footer";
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
        <header className={s.hero}>
          <h1 className={s.title}>Leadership</h1>
          <p className={s.intro}>
            Meet the pastors who lead and serve {site.name}.
          </p>
        </header>
        <TeamNav teams={teams.map(({ id, name }) => ({ id, name }))} />
        {teams.map((team) => (
          <TeamRow key={team.id} team={team} />
        ))}
      </main>
      <Footer />
    </>
  );
}
