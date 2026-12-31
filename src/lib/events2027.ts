import { addDays, type ChurchEvent } from "./events";
import { site } from "./site";

// The church's 2027 planner. The site shows these until the events table is
// in the database (supabase/migrations/20261230200000_events.sql, made from
// this list, and the changes after it); from then on, change them there.

type Kind = Omit<ChurchEvent, "id" | "start" | "end">;

const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-");

/** One event on each of the dates, "01-31", each lasting `days`. */
const on = (dates: string, kind: Kind, days = 1): ChurchEvent[] =>
  dates.split(" ").map((date) => {
    const start = date.length > 5 ? date : `2027-${date}`;
    return {
      id: `${start}-${slug(kind.title)}`,
      ...kind,
      start,
      end: addDays(start, days - 1),
    };
  });

const holiday = (dates: string, title: string, tentative?: boolean) =>
  on(dates, {
    title,
    department: "holiday",
    ...(tentative && {
      tentative,
      note: "Not yet confirmed by the Federal Government.",
    }),
  });

export const events2027: ChurchEvent[] = [
  // ---------- every month ----------
  ...on(
    "01-01 02-01 03-01 04-01 05-01 06-01 07-01 08-01 09-01 10-01 11-01 12-01",
    {
      title: "Fasting & Prayers",
      department: "general",
      from: "19:00",
      image: "/images/events/fasting-and-prayers.webp",
    },
    3,
  ),
  ...on(
    "01-02 02-06 03-06 04-03 05-01 06-05 07-03 08-07 09-04 10-02 11-06 12-04",
    {
      title: "When Men Pray",
      department: "men",
      from: "07:00",
      place: "Online, on Zoom",
      image: "/images/events/when-men-pray.webp",
    },
  ),
  ...on(
    "01-02 02-06 03-06 04-03 05-01 06-05 07-03 08-07 09-04 10-02 11-06 12-04",
    {
      title: "Tikvah Hour",
      department: "women",
      from: "07:00",
      image: "/images/events/tikvah-hour.webp",
      visit: true,
    },
  ),
  // (Not in July: the conference is on.)
  ...on("01-09 02-13 03-13 04-10 05-08 06-12 08-14 09-11 10-09 11-13 12-11", {
    title: "Power Up",
    department: "general",
    from: "08:00",
    visit: true,
  }),
  ...on("01-09 02-13 03-13 04-10 05-08 06-12 08-14 09-11 10-09 11-13 12-11", {
    title: "Street Church",
    department: "evangelism",
    from: "09:00",
    note: "For everyone, led by Evangelism. It follows Power Up.",
    image: "/images/events/street-church.webp",
    visit: true,
  }),
  ...on(
    "01-31 02-28 03-28 04-25 05-30 06-27 07-25 08-29 09-26 10-31 11-28 12-26",
    {
      title: "Thanksgiving / Child Dedication",
      department: "general",
      visit: true,
    },
  ),
  ...on(
    "01-30 02-27 03-31 04-30 05-31 06-30 07-31 08-31 09-30 10-30 11-30 12-31",
    {
      title: "24-Hour Prayers",
      department: "general",
      from: "00:00",
      until: "00:00",
      place: "Online",
      image: "/images/events/24-hour-prayers.webp",
    },
  ),
  ...on(
    "01-15 01-22 01-29 02-05 02-12 02-19 02-26 03-05 03-12 03-19 04-09 04-16 04-23 05-07 05-14 05-21 05-28 06-04 06-11 06-18 06-25 07-16 07-23 07-30 08-06 08-13 08-20 08-27 09-10 09-17 09-24 10-08 10-15 10-22 10-29 11-05 11-12 11-19 11-26 12-10 12-17 12-24",
    {
      title: "FEED",
      department: "general",
      from: "19:00",
      link: site.zoom,
      image: "/images/events/feed.webp",
      note: "Our online weekday service: a time of the Word and fellowship.",
    },
  ),

  // ---------- leaders and workers ----------
  ...on("01-21 02-11 03-11 04-08 05-13 06-03 07-01 08-12 09-09 10-14 12-16", {
    title: "Leaders’ Training",
    department: "leaders",
    leaders: true,
  }),
  ...on("11-11", {
    title: "Leaders’ Training",
    department: "leaders",
    leaders: true,
    tentative: true,
  }),
  ...on("03-21 06-20 09-19 12-19", {
    title: "Workers & Leaders Physical Meeting",
    department: "general",
    leaders: true,
  }),
  ...on("01-08", {
    title: "Annual Workers’ Meeting",
    department: "general",
    leaders: true,
  }),

  // ---------- the big ones ----------
  ...on("2026-12-31", {
    title: "Crossover Service",
    department: "general",
    from: "20:00",
    until: "01:00",
    place: site.contact.address,
    image: "/images/events/crossover.webp",
    visit: true,
    featured: true,
  }),
  ...on("01-10", {
    title: "Church Anniversary",
    from: "07:30",
    until: "12:00",
    place: site.contact.address,
    department: "general",
    visit: true,
    featured: true,
  }),
  ...on("03-28", {
    title: "Easter Sunday",
    department: "general",
    visit: true,
    featured: true,
  }),
  ...on("05-15", {
    title: "CBS Summit",
    department: "general",
    featured: true,
    tentative: true,
  }),
  ...on("05-27", {
    title: "Children’s Day",
    department: "children",
    featured: true,
  }),
  ...on(
    "07-07",
    {
      title: "Recalibrate Conference",
      department: "general",
      visit: true,
      featured: true,
    },
    5,
  ),
  ...on("08-08", { title: "Revitalization", department: "general" }, 28),
  ...on("09-05", { title: "End of Year Wrap-Up", department: "general" }, 26),

  // ---------- public holidays ----------
  ...holiday("01-01", "New Year’s Day"),
  ...holiday("03-10", "Eid-el-Fitr", true),
  ...holiday("03-11", "Eid-el-Fitr Holiday", true),
  ...holiday("03-26", "Good Friday"),
  ...holiday("03-29", "Easter Monday"),
  ...holiday("05-01", "Workers’ Day"),
  ...holiday("05-03", "Workers’ Day Holiday"),
  ...holiday("05-17", "Eid-el-Kabir", true),
  ...holiday("05-18", "Eid-el-Kabir Holiday", true),
  ...holiday("06-12", "Democracy Day"),
  ...holiday("06-14", "Democracy Day Holiday"),
  ...holiday("08-15", "Eid-el-Maulud", true),
  ...holiday("08-16", "Eid-el-Maulud Holiday", true),
  ...holiday("10-01", "Independence Day"),
  ...holiday("12-25", "Christmas Day"),
  ...holiday("12-26", "Boxing Day"),
  ...holiday("12-27", "Christmas Day Holiday"),
  ...holiday("12-28", "Boxing Day Holiday"),
];
