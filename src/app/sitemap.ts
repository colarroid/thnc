import type { MetadataRoute } from "next";
import { bioPath, ministers } from "@/lib/ministers";
import { site } from "@/lib/site";

/** Every page, for Google. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    ...site.menu.map(({ href }) => href),
    ...ministers.map(bioPath).filter((path) => path !== undefined),
  ];
  return pages.map((href) => ({ url: new URL(href, site.url).href }));
}
