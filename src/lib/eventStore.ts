import { cacheLife, cacheTag } from "next/cache";
import { comingUp, highlights, today, type ChurchEvent } from "./events";
import { events2027 } from "./events2027";
import { database } from "./supabase";

// Server only. The dashboard, once it is built, calls updateTag("events")
// after a change, and every page shows it at once.

const DAY = 60 * 60 * 24;

/** The whole calendar, looked up again every hour. */
export async function getEvents(): Promise<ChurchEvent[]> {
  "use cache";
  cacheTag("events");
  try {
    const db = database();
    // Development, before the keys are set.
    if (!db) {
      cacheLife({ stale: 300, revalidate: 300, expire: DAY });
      return events2027;
    }
    const { data, error } = await db
      .from("events")
      .select()
      .eq("published", true)
      .order("starts_on")
      .limit(1000);
    if (error) throw new Error(`events: ${error.message}`);
    cacheLife({ stale: 300, revalidate: 3600, expire: DAY * 30 });
    return data.map((row) => ({
      id: row.id,
      title: row.title,
      start: row.starts_on,
      end: row.ends_on,
      from: row.starts_at?.slice(0, 5),
      until: row.ends_at?.slice(0, 5),
      department: row.department,
      note: row.note ?? undefined,
      place: row.place ?? undefined,
      link: row.link ?? undefined,
      image: row.image_url ?? undefined,
      leaders: row.leaders || undefined,
      visit: row.visit || undefined,
      featured: row.featured || undefined,
      tentative: row.tentative || undefined,
    }));
  } catch (e) {
    // The table isn't there yet, or can't be reached: the printed planner.
    console.error("Events not loaded, showing the 2027 planner:", e);
    cacheLife({ stale: 300, revalidate: 300, expire: DAY });
    return events2027;
  }
}

/** The next events, for the home page (`few`) or the Events page. */
export async function getComing(few: boolean, most: number) {
  "use cache";
  cacheTag("events");
  cacheLife({ stale: 300, revalidate: 1800, expire: DAY * 7 });
  const events = await getEvents();
  const now = Date.now();
  return few
    ? highlights(events, now, most)
    : comingUp(events, now).slice(0, most);
}

/** The whole calendar, and today's date to open it on. */
export async function getCalendar() {
  "use cache";
  cacheTag("events");
  cacheLife({ stale: 300, revalidate: 1800, expire: DAY * 7 });
  return { events: await getEvents(), day: today(Date.now()) };
}
