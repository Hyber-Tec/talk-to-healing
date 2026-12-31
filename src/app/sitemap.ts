import type { MetadataRoute } from "next";

import { articleHref, articles } from "@/lib/articles";
import { site, team } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/team", "/journal", ...team.map(({ slug }) => `/team/${slug}`)];
  // Trailing slashes match how the static site serves its folders.
  const address = (path: string) => encodeURI(`${site.url}${path === "/" ? path : `${path}/`}`);
  return [
    ...pages.map((path) => ({ url: address(path) })),
    ...articles.map(({ slug, date }) => ({ url: address(articleHref(slug)), lastModified: date })),
  ];
}
