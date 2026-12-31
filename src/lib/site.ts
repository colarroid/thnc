// The church's current website, which this one replaces.
const CHURCH = "https://thehopenation.church";

/** Menu and footer links to the current website are switched off: they show,
    greyed, but go nowhere until this site has those pages. */
export const isOff = (href: string) => href.startsWith(CHURCH);

/** Whether a menu link is the page being visited ("page"), or the section it
    belongs to ("true"), as Leadership is for each pastor's page. */
export function currentFor(href: string, pathname: string) {
  if (href === pathname) return "page";
  if (href !== "/" && pathname.startsWith(`${href}/`)) return "true";
}

export const site = {
  name: "The Hope Nation Church",
  /** Its address, for Google and for links people share. With "www", as in
      Vercel, which sends the one without it here: never redirect it back. */
  url: "https://www.thehopenation.church",
  joinOnline: "/watch",
  /** YouTube opens the service here while one is on; otherwise, the channel. */
  live: "https://www.youtube.com/@thehopenationchurch/live",
  /** The Zoom meeting for Daily Prayers and FEED. */
  zoom: "https://us05web.zoom.us/j/83856100047?pwd=AqkaLrmcjDAfOue4kIBN21bT5zDVwE.1",
  socials: [
    { label: "YouTube", href: "https://www.youtube.com/@thehopenationchurch" },
    {
      label: "Instagram",
      href: "https://www.instagram.com/thehopenationchurch",
    },
    {
      label: "Spotify",
      href: "https://open.spotify.com/show/0cdAHhKAR3u2YiMeQsXIeG",
    },
  ],
  contact: {
    email: "info@thehopenation.church",
    phones: ["(+234) 707 610 3456", "(+234) 707 684 5799"],
    address:
      "Tripple C Event Center, 8/9 Commercial Avenue, Sabo, Yaba, Lagos, Nigeria",
    map: "https://maps.app.goo.gl/wmt1V8WaLYyrikov5",
  },
  menu: [
    { label: "Home", href: "/" },
    { label: "About Hope Nation", href: "/about-us" },
    { label: "Leadership", href: "/leadership" },
    { label: "Plan Your Visit", href: "/plan-your-visit" },
    { label: "Events", href: "/events" },
    { label: "Get Involved", href: "/get-involved" },
    { label: "Watch", href: "/watch" },
    { label: "Promise of the Year", href: "/promise-of-the-year" },
    { label: "Scholarship", href: "/scholarship" },
    { label: "Give", href: "/give" },
    { label: "Contact Us", href: "/contact-us" },
  ],
} as const;
