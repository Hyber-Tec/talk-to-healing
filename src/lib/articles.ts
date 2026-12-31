import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Article, ArticleImage } from "@/content/schema";
import { findMember, site } from "@/lib/site";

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
/** Addresses arrive percent-encoded when they use another alphabet. */
export const findArticle = (slug: string) => bySlug.get(decodeURIComponent(slug));

/** Articles keep the address they had on the practice's previous site, so old links and search results still work. */
export const articleHref = (slug: string) => `/post/${slug}`;
export const journalHref = (page: number) => (page === 1 ? "/journal" : `/journal/${page}`);

/** What a list shows for an article: its cover, or else the first picture in it. */
export function thumbnailOf({ cover, body }: Article): ArticleImage | undefined {
  return cover ?? body.find((block) => block._type === "picture");
}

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

/** Pages of the previous site, and addresses people are likely to try, with the page that answers them now. */
const movedPages: [RegExp, string][] = [
  [/^\/(book|service-page|contact)/, "/#contact"],
  [/^\/services/, "/#services"],
  [/^\/insurance/, "/#insurance"],
  [/^\/faq/, "/#faq"],
  [/^\/(about|team|blank)(-|\/|$)/, "/team"],
  [/^\/(blog|post)/, "/journal"],
];

/**
 * Turns links to the practice's own domain into links within this site; others stay as written.
 * An address nothing here answers to belongs to the previous site, so it goes to the closest page, never a dead end.
 */
export function resolveHref(href: string) {
  if (!URL.canParse(href)) return href;
  const { hostname, pathname, hash } = new URL(href);
  if (hostname.replace(/^www\./, "") !== siteHost) return href;
  const [section = "", slug = ""] = pathname.split("/").filter(Boolean);
  const exists =
    slug === ""
      ? ["", "team", "journal"].includes(section)
      : (section === "post" && findArticle(slug)) || (section === "team" && findMember(slug));
  if (exists) return `${pathname.replace(/\/$/, "") || "/"}${hash}`;
  return movedPages.find(([pattern]) => pattern.test(pathname))?.[1] ?? "/";
}
