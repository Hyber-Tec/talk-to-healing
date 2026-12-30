import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";

import { ArticleBody } from "@/components/journal/article-body";
import { ArticleCard } from "@/components/journal/article-card";
import { ArticleImage } from "@/components/journal/article-image";
import { BlurFade } from "@/components/motion/blur-fade";
import { ContactCta } from "@/components/sections/contact-cta";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { articleHref, articles, findArticle, formatDate, imageAt, tones } from "@/lib/articles";
import { photoOf } from "@/lib/asset";
import { findMember, site } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/post/[slug]">): Promise<Metadata> {
  const article = findArticle((await params).slug);
  if (!article) return {};
  const { title, summary: description, date, cover } = article;
  return {
    title: `${title} | ${site.name}`,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: date,
      ...(cover && { images: [{ url: imageAt(cover, 1200), alt: cover.alt }] }),
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/post/[slug]">) {
  const article = findArticle((await params).slug);
  if (!article) notFound();

  // Someone who has left the team keeps their byline, without a photo or profile to link to.
  const author = article.author && { name: article.author.name, member: findMember(article.author.slug) };
  const more = articles.filter((other) => other.slug !== article.slug).slice(0, 3);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.summary,
    datePublished: article.date,
    url: `${site.url}${articleHref(article.slug)}`,
    ...(article.cover && { image: imageAt(article.cover, 1200) }),
    ...(author && { author: { "@type": "Person", name: author.name } }),
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };

  return (
    <>
      <SiteHeader />
      <main id="main">
        <article className="relative isolate overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-48 -left-40 -z-10 size-[46rem] rounded-full bg-[radial-gradient(closest-side,rgba(227,234,224,0.95),transparent)]"
          />
          <div className="mx-auto max-w-[48rem] px-5 sm:px-8">
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-ink-soft transition-colors hover:text-ink"
            >
              <PiArrowLeft aria-hidden /> Our journal
            </Link>
            <BlurFade offset={10} blur="4px" duration={0.7}>
              <h1
                lang={article.lang}
                className="mt-8 font-serif text-[2.2rem] leading-[1.12] tracking-[-0.02em] text-balance text-ink sm:text-5xl"
              >
                {article.title}
              </h1>
              <div className="mt-8 flex items-center gap-4 border-b border-border/70 pb-8">
                {author?.member && (
                  <Image
                    src={photoOf(author.member.slug)}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 shrink-0 rounded-full object-cover object-[50%_20%] ring-4 ring-white"
                  />
                )}
                <div className="text-sm leading-relaxed text-ink-soft">
                  {author && (
                    <p className="font-medium text-ink">
                      {author.member ? (
                        <Link href={`/team/${author.member.slug}`} className="underline-offset-4 hover:underline">
                          {author.member.name}
                          {author.member.credentials && `, ${author.member.credentials}`}
                        </Link>
                      ) : (
                        author.name
                      )}
                    </p>
                  )}
                  <p>
                    <time dateTime={article.date}>{formatDate(article.date)}</time> · {article.minutes} min read
                  </p>
                </div>
              </div>
            </BlurFade>
            {article.cover && (
              <ArticleImage
                image={article.cover}
                eager
                sizes="(min-width: 768px) 44rem, 92vw"
                className="mt-10 aspect-[16/9] w-full rounded-[1.75rem] bg-linen object-cover"
              />
            )}
            <div lang={article.lang} className="mt-10">
              <ArticleBody body={article.body} />
            </div>
          </div>
        </article>

        {more.length > 0 && (
          <section aria-labelledby="more-title" className="bg-linen/70 py-20 sm:py-24">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <h2 id="more-title" className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
                  More from our journal
                </h2>
                <Link
                  href="/journal"
                  className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink underline decoration-sand decoration-2 underline-offset-[6px] transition-colors hover:text-sand-deep"
                >
                  See all articles <PiArrowRight aria-hidden />
                </Link>
              </div>
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((other, index) => (
                  <li key={other.slug}>
                    <ArticleCard article={other} tone={tones[index % tones.length]} as="h3" />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <div className="pt-16">
          <ContactCta />
        </div>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        // < is escaped so nothing written in the editor can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
