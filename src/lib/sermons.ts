import { cacheLife } from "next/cache";

// Server only. The newest sermons on the church's YouTube channel, from the
// free feed YouTube keeps for every channel (no key needed).

// The channel's id with "UULF" in place of "UC" is its Videos tab: full
// videos only, without Shorts or the raw Sunday live streams.
const FEED =
  "https://www.youtube.com/feeds/videos.xml?playlist_id=UULF9Wwn9jdsgQFBBvpjkA7aAA";
// The newest by itself on the Watch page, and five more.
const MOST = 6;

export type Sermon = {
  id: string;
  title: string;
  /** Who preached, as the video's title gives it. */
  preacher?: string;
  date: string;
  image: string;
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  "#39": "'",
};
const decode = (s: string) =>
  s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e: string) => ENTITIES[e]);

/** Titles read "FEED - Rise Again | Pastor Emmanuel Aina | 18/12/26", with
    any part but the first missing, and now and then an "l" for the bar. */
function read(full: string, published: string) {
  const parts = full.split(/\s*\|\s*|\s+l\s+(?=Pastor)/).filter(Boolean);
  let day = new Date(published);
  const rest: string[] = [];
  let preacher: string | undefined;
  for (const part of parts) {
    const d = part.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
    if (d) {
      const [date, month, year] = d.slice(1).map(Number);
      const told = new Date(Date.UTC((year % 2000) + 2000, month - 1, date));
      if (told.getUTCMonth() === month - 1) day = told;
    } else if (!preacher && /^Pastors?\s/i.test(part)) preacher = part;
    else rest.push(part);
  }
  const [, feed, name] =
    (rest.join(" | ") || full).match(/^(?:(FEED)\s*-\s*)?(.+)$/) ?? [];
  return {
    day: day.getTime(),
    title: name ?? full,
    preacher,
    feed: Boolean(feed),
    date: day.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  };
}

/** YouTube makes the large picture only for some videos. */
async function picture(id: string) {
  const large = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  const found = await fetch(large, { method: "HEAD" }).catch(() => null);
  return found?.ok ? large : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

async function load(): Promise<Sermon[]> {
  const res = await fetch(FEED, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`YouTube feed: ${res.status}`);
  const videos = (await res.text())
    .split("<entry>")
    .slice(1)
    .map((entry) => {
      const get = (tag: string) =>
        decode(entry.match(new RegExp(`<${tag}>([^<]*)`))?.[1] ?? "");
      return {
        id: get("yt:videoId"),
        title: get("title"),
        published: get("published"),
      };
    })
    .filter((v) => v.id && v.title && !/worship session/i.test(v.title))
    // Sunday's only, without the FEED series, by the day they were preached:
    // some are uploaded late.
    .map(({ id, title, published }) => ({ id, ...read(title, published) }))
    .filter((v) => !v.feed)
    .sort((a, b) => b.day - a.day)
    .slice(0, MOST);
  if (!videos.length) throw new Error("YouTube feed: no videos in it");
  return Promise.all(
    videos.map(async ({ id, title, preacher, date }) => ({
      id,
      title,
      preacher,
      date,
      image: await picture(id),
    })),
  );
}

/** Looked up again every hour. */
export async function latestSermons(): Promise<Sermon[]> {
  "use cache";
  let problem: unknown;
  // The feed fails now and then, and works a moment later.
  for (let i = 0; i < 3; i++) {
    try {
      const sermons = await load();
      cacheLife({ stale: 300, revalidate: 3600, expire: 60 * 60 * 24 * 60 });
      return sermons;
    } catch (e) {
      problem = e;
    }
  }
  console.error("Sermons not loaded:", problem);
  // On the live site an error keeps the page as it last was. A build, or
  // development, has no last page: it goes without the section for now.
  if (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  )
    throw problem;
  cacheLife({ stale: 300, revalidate: 300, expire: 60 * 60 * 24 });
  return [];
}
