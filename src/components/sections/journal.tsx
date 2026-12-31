import Link from "next/link";
import { PiArrowRight } from "react-icons/pi";

import { ArticleCard } from "@/components/journal/article-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { articles, tones } from "@/lib/articles";

export function Journal() {
  return (
    <section id="journal" aria-labelledby="journal-title" className="relative py-12 sm:py-16 lg:py-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <SectionHeading
            id="journal-title"
            eyebrow="From our journal"
            title={
              <>
                Words for the <span className="text-sand-bright italic">in‑between</span> days
              </>
            }
            description="Gentle, practical writing for the moments between sessions."
          />
          <Link
            href="/journal"
            className="inline-flex shrink-0 items-center gap-1.5 self-start font-medium text-ink underline decoration-sand decoration-2 underline-offset-[6px] transition-colors hover:text-sand-deep md:self-end"
          >
            Read the journal <PiArrowRight aria-hidden />
          </Link>
        </div>
        {/* On phones the cards sit in a row to swipe, so three articles take the height of one. */}
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0">
          {articles.slice(0, 3).map((article, index) => (
            <li key={article.slug} className="w-[82%] shrink-0 snap-center sm:w-auto">
              <ArticleCard article={article} tone={tones[index]} as="h3" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
