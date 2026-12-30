import Image from "next/image";
import Link from "next/link";
import { PiArrowRight, PiClock } from "react-icons/pi";

import { ArticleImage } from "@/components/journal/article-image";
import type { Article } from "@/content/schema";
import { articleHref, formatDate, thumbnailOf } from "@/lib/articles";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/utils";

/** A journal article in a list: its picture, or a brand color with the logo's leaves when it has none. */
export function ArticleCard({
  article,
  tone,
  as: Heading = "h2",
}: {
  article: Article;
  tone: string;
  as?: "h2" | "h3";
}) {
  const thumbnail = thumbnailOf(article);
  return (
    <Link
      href={articleHref(article.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border/70 bg-card/80 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(29,55,60,0.35)]"
    >
      <span className={cn("relative block aspect-[16/9] shrink-0 overflow-hidden", tone)}>
        {thumbnail ? (
          <ArticleImage
            image={thumbnail}
            decorative
            sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 92vw"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <Image
            src={asset("/brand/logo-mark.svg")}
            alt=""
            width={288}
            height={267}
            unoptimized
            className="absolute -right-8 -bottom-14 w-56 opacity-[0.14] transition-transform duration-700 group-hover:scale-105 group-hover:-rotate-3"
          />
        )}
      </span>
      <span className="flex flex-1 flex-col p-6 sm:p-7">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78rem] font-medium text-ink-soft">
          <time dateTime={article.date}>{formatDate(article.date)}</time>
          <span className="flex items-center gap-1.5">
            <PiClock className="size-4" aria-hidden /> {article.minutes} min read
          </span>
        </span>
        <Heading lang={article.lang} className="mt-3 line-clamp-4 font-serif text-xl leading-snug text-pretty text-ink">
          {article.title}
        </Heading>
        <span lang={article.lang} className="mt-3 line-clamp-3 text-[0.95rem] leading-relaxed text-ink-soft">
          {article.summary}
        </span>
        <span className="mt-auto flex items-center gap-1.5 pt-6 text-sm font-semibold text-ink">
          Read article
          <PiArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </span>
    </Link>
  );
}
