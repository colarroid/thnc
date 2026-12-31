// The pages of the church's WordPress website, which this one replaces, and
// where each is now: links to them are on flyers, videos and in Google.

const moved: Record<string, string> = {
  "/home": "/",
  "/stream": "/watch",
  "/join-feed": "/watch#ways",
  "/morning-prayers": "/watch#ways",
  "/pick-a-promise": "/promise-of-the-year",
  "/prayer-request": "/contact-us",
  "/our-leaders": "/leadership",
  "/our-pastors": "/leadership",
  "/our-elders": "/leadership",
  "/core-values-2": "/about-us#values",
  "/our-strategy": "/about-us#how",
  "/our-beliefs": "/about-us#beliefs",
  "/discipleship": "/about-us#how",
  "/serve": "/get-involved#serve",
};

// Nothing here takes their place yet, so these may still change.
const gone: Record<string, string> = {
  "/events/recalibrate-2026": "/events",
  "/cbs-registration": "/events",
  "/digest": "/",
  "/what-is-your-esteem-status": "/",
  "/humans-of-hope-nation": "/",
  "/the-best-gps-ever": "/",
  "/category/:path*": "/",
  "/author/:path*": "/",
};

const list = (pages: Record<string, string>, permanent: boolean) =>
  Object.entries(pages).map(([source, destination]) => ({
    source,
    destination,
    permanent,
  }));

export const oldPages = [...list(moved, true), ...list(gone, false)];
