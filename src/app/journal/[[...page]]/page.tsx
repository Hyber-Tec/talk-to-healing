import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";

import { ArticleCard } from "@/components/journal/article-card";
import { BlurFade } from "@/components/motion/blur-fade";
import { ContactCta } from "@/components/sections/contact-cta";
import { SectionHeading } from "@/components/sections/section-heading";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { articles, articlesPerPage, journalHref, journalPages, tones } from "@/lib/articles";
import { site } from "@/lib/site";

/** `/journal`, then `/journal/2` and on. One optional segment, because a static export rejects a route with no pages. */
export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: journalPages }, (_, index) => ({ page: index === 0 ? [] : [String(index + 1)] }));
}

async function pageNumber(params: PageProps<"/journal/[[...page]]">["params"]) {
  const { page } = await params;
  const number = page ? Number(page[0]) : 1;
  if ((page?.length ?? 0) > 1 || !Number.isInteger(number) || number < 1 || number > journalPages) notFound();
  return number;
}

export async function generateMetadata({ params }: PageProps<"/journal/[[...page]]">): Promise<Metadata> {
  const page = await pageNumber(params);
  return {
    title: `Journal${page > 1 ? `, page ${page}` : ""} | ${site.name}`,
    description: `Gentle, practical writing on therapy, family, culture, and healing from ${site.name} in Johns Creek, Georgia.`,
  };
}

export default async function JournalPage({ params }: PageProps<"/journal/[[...page]]">) {
  const page = await pageNumber(params);
  const start = (page - 1) * articlesPerPage;
  const linkClass =
    "inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-medium text-ink transition-colors hover:bg-white";

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section aria-labelledby="journal-title" className="relative overflow-hidden pt-36 pb-24 sm:pt-44 sm:pb-32">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 -right-40 -z-10 size-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(227,234,224,0.9),transparent)]"
          />
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHeading
              id="journal-title"
              as="h1"
              eyebrow="Our journal"
              title={
                <>
                  Words for the <span className="text-sand-bright italic">in‑between</span> days
                </>
              }
              description="Gentle, practical writing for the moments between sessions."
            />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.slice(start, start + articlesPerPage).map((article, index) => (
                <li key={article.slug}>
                  <BlurFade inView offset={12} blur="4px" duration={0.6} delay={0.05 * (index % 3)} className="h-full">
                    <ArticleCard article={article} tone={tones[index % tones.length]} />
                  </BlurFade>
                </li>
              ))}
            </ul>
            {journalPages > 1 && (
              <nav aria-label="Journal pages" className="mt-14 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                {page > 1 ? (
                  <Link href={journalHref(page - 1)} rel="prev" className={`${linkClass} justify-self-start`}>
                    <PiArrowLeft aria-hidden /> Newer
                  </Link>
                ) : (
                  <span />
                )}
                <p className="text-sm text-ink-soft tabular-nums">
                  Page {page} of {journalPages}
                </p>
                {page < journalPages && (
                  <Link href={journalHref(page + 1)} rel="next" className={`${linkClass} justify-self-end`}>
                    Older <PiArrowRight aria-hidden />
                  </Link>
                )}
              </nav>
            )}
          </div>
        </section>
        <ContactCta />
      </main>
      <SiteFooter />
    </>
  );
}
