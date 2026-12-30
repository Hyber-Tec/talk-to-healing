import Image from "next/image";
import Link from "next/link";
import { PiArrowRight, PiArrowUpRight, PiClock } from "react-icons/pi";

import { BlurFade } from "@/components/motion/blur-fade";
import { SectionHeading } from "@/components/sections/section-heading";
import type { Article } from "@/content/schema";
import { articleHref, articles, tones } from "@/lib/articles";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

export function Journal() {
  // The newest article large, and the three before it.
  const [featured, ...rest] = articles.slice(0, 4);
  return (
    <section id="journal" aria-labelledby="journal-title" className="relative pb-24 sm:pb-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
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
          <BlurFade inView offset={8} blur="4px" duration={0.6} delay={0.2} className="shrink-0">
            <Link
              href="/journal"
              className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink underline decoration-sand decoration-2 underline-offset-[6px] transition-colors hover:text-sand-deep"
            >
              Read the journal <PiArrowRight aria-hidden />
            </Link>
          </BlurFade>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-2 lg:gap-5">
          <BlurFade inView offset={14} blur="4px" duration={0.7} className="lg:row-span-3">
            <PostCard article={featured} tone={tones[0]} featured />
          </BlurFade>
          {rest.map((article, index) => (
            <BlurFade key={article.slug} inView offset={14} blur="4px" duration={0.7} delay={0.08 * (index + 1)}>
              <PostCard article={article} tone={tones[index + 1]} />
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  );
}

function PostCard({ article, tone, featured }: { article: Article; tone: string; featured?: boolean }) {
  return (
    <Link
      href={articleHref(article.slug)}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(29,55,60,0.35)] sm:p-8",
        tone,
        featured && "min-h-[22rem] lg:p-10",
      )}
    >
      <p className="flex items-center gap-1.5 text-[0.78rem] font-medium text-ink/70">
        <PiClock className="size-4" aria-hidden /> {article.minutes} min read
      </p>
      <h3
        lang={article.lang}
        className={cn(
          "mt-4 font-serif leading-snug text-pretty text-ink",
          featured ? "text-[1.75rem] sm:text-[2.1rem] sm:leading-[1.2]" : "text-xl",
        )}
      >
        {article.title}
      </h3>
      {featured && <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-ink/75">{article.summary}</p>}
      {featured && (
        <Image
          src={asset("/brand/logo-mark.svg")}
          alt=""
          width={288}
          height={267}
          unoptimized
          className="pointer-events-none absolute -right-10 bottom-14 w-72 opacity-[0.12] transition-transform duration-700 group-hover:scale-105 group-hover:-rotate-3"
        />
      )}
      <span className="mt-auto flex items-center justify-between pt-8 text-sm font-semibold text-ink">
        Read article
        <span className="flex size-10 items-center justify-center rounded-full bg-white/70 transition-all duration-500 group-hover:rotate-45 group-hover:bg-white">
          <PiArrowUpRight className="size-4.5" aria-hidden />
        </span>
      </span>
    </Link>
  );
}
