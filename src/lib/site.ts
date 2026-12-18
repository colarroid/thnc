// Links used by the hero's edges and menu. They point at the current
// thehopenation.church pages until this site has its own.
const CHURCH = "https://thehopenation.church";

export const site = {
  name: "The Hope Nation Church",
  joinOnline: `${CHURCH}/stream`,
  socials: [
    { label: "YouTube", href: "https://www.youtube.com/@thehopenationchurch" },
    { label: "Instagram", href: "https://www.instagram.com/thehopenationchurch" },
  ],
  menu: [
    { label: "Home", href: "/" },
    { label: "About Hope Nation", href: `${CHURCH}/about-us` },
    { label: "Leadership", href: `${CHURCH}/our-leaders` },
    { label: "Events", href: `${CHURCH}/events/` },
    { label: "Get Involved", href: `${CHURCH}/get-involved` },
    { label: "Live Stream", href: `${CHURCH}/stream/`, tag: "Watch" },
    { label: "Pick a Promise", href: `${CHURCH}/pick-a-promise/` },
    { label: "Promise of the Year", href: `${CHURCH}/promise-of-the-year/` },
    { label: "Scholarship", href: "https://scholarship.thehopenation.church/", tag: "Apply" },
    { label: "Give", href: `${CHURCH}/give` },
    { label: "Contact Us", href: `${CHURCH}/contact-us` },
  ],
  // The changing word in the hero headline.
  heroWords: ["Worship", "Family", "Purpose", "Hope"],
} as const;
