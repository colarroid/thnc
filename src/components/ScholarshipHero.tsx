import { scholarship } from "@/lib/scholarship";
import GlowHero from "./GlowHero";
import { CheckButton } from "./ScholarshipChecker";
import { Chevron } from "./heroButton";
import h from "./Hero.module.css";

export default function ScholarshipHero() {
  const { open, session, form } = scholarship;
  return (
    <GlowHero
      status={open ? "Applications are open" : "Applications are now closed"}
      open={open}
      lines={["The Hope Nation", "Church Scholarship", session]}
    >
      {open && (
        <a className={`ink ${h.button} ${h.solid}`} href={form}>
          Apply now <Chevron />
        </a>
      )}
      <a className={`ink ${h.button} ${open ? "" : h.solid}`} href="#offer">
        See what’s on offer <Chevron />
      </a>
      {!open && (
        <CheckButton className={`ink ${h.button}`}>
          Check if you qualify <Chevron />
        </CheckButton>
      )}
    </GlowHero>
  );
}
