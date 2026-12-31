import type { Metadata } from "next";
import Link from "next/link";

import { resolveHref } from "@/lib/articles";
import { asset } from "@/lib/asset";
import { site } from "@/lib/site";

/** Likely guesses and pages of the practice's previous site, so bookmarks and search results lead to the page that replaced them. */
const moved = [
  "contact",
  "services",
  "insurance",
  "faq",
  "about",
  "blog",
  "book-online",
  "service-page/free-consultation",
  "booking-calendar/free-consultation",
  "blog-1",
  "blank-1",
  "blank-2",
  "blank-3",
  "team-4",
  "about-1",
  "about-4",
  ...["1", "2", "3", "4", "5", "6", "8", "9", "10", "14", "15", "16"].map((number) => `about-4-${number}`),
];

export const dynamicParams = false;
export function generateStaticParams() {
  return moved.map((path) => ({ moved: path.split("/") }));
}

async function destination(params: PageProps<"/[...moved]">["params"]) {
  return resolveHref(`${site.url}/${(await params).moved.join("/")}`) as `/${string}`;
}

export async function generateMetadata({ params }: PageProps<"/[...moved]">): Promise<Metadata> {
  const [path] = (await destination(params)).split("#");
  return { title: site.name, alternates: { canonical: `${site.url}${path}` } };
}

/** A plain file host cannot answer "moved", so the page itself sends visitors on; search engines read it the same way. */
export default async function MovedPage({ params }: PageProps<"/[...moved]">) {
  const href = await destination(params);
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center p-8 text-center text-ink">
      <meta httpEquiv="refresh" content={`0;url=${asset(href)}`} />
      <p>
        This page has moved.{" "}
        <Link href={href} className="font-medium underline decoration-sand decoration-2 underline-offset-4">
          Continue to {site.shortName}
        </Link>
      </p>
    </main>
  );
}
