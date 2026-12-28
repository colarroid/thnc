import { Playfair_Display } from "next/font/google";
import s from "./PageHead.module.css";

// The home hero's title face.
const playfair = Playfair_Display({ subsets: ["latin"], weight: "400" });

/** The dark band with an inner page's title and opening line. */
export default function PageHead({
  title,
  intro,
}: {
  title: string;
  intro: string;
}) {
  return (
    <header className={s.hero}>
      <h1 className={`${s.title} ${playfair.className}`}>
        <span>{title}</span>
      </h1>
      <p className={s.intro}>{intro}</p>
    </header>
  );
}
