import type { NextConfig } from "next";

const files = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      // The sermons’ pictures, from YouTube.
      new URL("https://i.ytimg.com/vi/**"),
      // The events’ own pictures, put in the database's file store.
      ...(files ? [new URL("/storage/v1/object/public/**", files)] : []),
    ],
  },
};

export default nextConfig;
