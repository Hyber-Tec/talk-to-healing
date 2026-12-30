import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Article, ArticleImage } from "@/content/schema";
import { site } from "@/lib/site";

/**
 * The journal, newest first. Read from disk while building, and only by server components, so the
 * articles never reach the browser bundle. They are too many to keep in git; `npm run content:pull` brings them.
 */
const file = path.join(process.cwd(), "src/content/articles.json");
if (!existsSync(file)) throw new Error("The journal is missing. Run `npm run content:pull` first.");
export const articles = JSON.parse(readFileSync(file, "utf8")) as Article[];

export const articlesPerPage = 12;
export const journalPages = Math.ceil(articles.length / articlesPerPage);

const bySlug = new Map(articles.map((article) => [article.slug, article]));
export const findArticle = (slug: string) => bySlug.get(slug);

/** Articles keep the address they had on the practice's previous site, so old links and search results still work. */
export const articleHref = (slug: string) => `/post/${slug}`;
export const journalHref = (page: number) => (page === 1 ? "/journal" : `/journal/${page}`);

/** Card colors, repeating in the order the articles appear. */
export const tones = ["bg-sage", "bg-blush", "bg-sand-soft", "bg-linen"] as const;

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const formatDate = (date: string) => dateFormat.format(new Date(`${date}T00:00:00Z`));

/** The picture at a given width; Sanity's image servers resize it and pick the best format. */
export function imageAt(image: ArticleImage, width: number) {
  const url = new URL(image.src);
  url.searchParams.set("w", String(Math.min(width, image.width)));
  url.searchParams.set("auto", "format");
  url.searchParams.set("q", "75");
  return url.href;
}

const siteHost = new URL(site.url).hostname.replace(/^www\./, "");

/** Pages of the previous site that articles link to, and where they live now. */
const movedPages: [RegExp, string][] = [
  [/^\/(book-online|service-page|booking-calendar)(\/|$)/, "/#contact"],
  [/^\/(about|team)(-|\/|$)/, "/team"],
  [/^\/blog(-|\/|$)/, "/journal"],
  [/^\/?$/, "/"],
];

/** Turns links to the practice's own domain into links within this site; others stay as written. */
export function resolveHref(href: string) {
  if (!URL.canParse(href)) return href;
  const { hostname, pathname } = new URL(href);
  if (hostname.replace(/^www\./, "") !== siteHost) return href;
  const slug = pathname.match(/^\/post\/([^/]+)\/?$/)?.[1];
  if (slug) return findArticle(slug) ? articleHref(slug) : href;
  return movedPages.find(([pattern]) => pattern.test(pathname))?.[1] ?? href;
}
