import type { NextConfig } from "next";
import { oldPages } from "./src/lib/oldPages";
import { site } from "./src/lib/site";

const files = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  redirects: async () => [
    // The site's first address leads to the same page at its own.
    {
      source: "/:path*",
      has: [{ type: "host", value: "thnc.vercel.app" }],
      destination: `${site.url}/:path*`,
      permanent: false,
    },
    // The church's email stays on this SiteGround server, which had it here.
    {
      source: "/webmail/:path*",
      destination: "https://gtxm1225.siteground.biz/webmail/",
      permanent: false,
    },
    // The calendar was a page of its own. (An event's #id is carried over.)
    {
      source: "/events/calendar",
      destination: "/events?view=calendar",
      permanent: false,
    },
    ...oldPages,
  ],
  images: {
    // 90 for the church's own photographs, filling the screen.
    qualities: [75, 90],
    remotePatterns: [
      // The sermons’ pictures, from YouTube.
      new URL("https://i.ytimg.com/vi/**"),
      // The events’ own pictures, put in the database's file store.
      ...(files ? [new URL("/storage/v1/object/public/**", files)] : []),
    ],
  },
};

export default nextConfig;
