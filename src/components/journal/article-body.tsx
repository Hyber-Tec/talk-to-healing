import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";

import { ArticleImage } from "@/components/journal/article-image";
import type { Article, ArticleImage as Picture } from "@/content/schema";
import { resolveHref } from "@/lib/articles";

const linkClass =
  "font-medium text-ink underline decoration-sand decoration-2 underline-offset-4 transition-colors hover:text-sand-deep";

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mt-6">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mt-14 font-serif text-[1.8rem] leading-[1.2] text-balance text-ink sm:text-[2.1rem]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-10 font-serif text-[1.35rem] leading-snug text-balance text-ink sm:text-[1.5rem]">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-8 border-l-2 border-sand pl-6 font-serif text-[1.35rem] leading-[1.5] text-ink">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mt-6 flex list-disc flex-col gap-3 pl-6 marker:text-sand-deep">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="mt-6 flex list-decimal flex-col gap-3 pl-6 marker:font-medium marker:text-sand-deep">
        {children}
      </ol>
    ),
  },
  listItem: ({ children }) => <li className="pl-1.5">{children}</li>,
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
    link: ({ children, value }) => {
      const href = resolveHref(value?.href ?? "");
      if (href.startsWith("/")) {
        return (
          <Link href={href} className={linkClass}>
            {children}
          </Link>
        );
      }
      const external = href.startsWith("http");
      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={linkClass}
        >
          {children}
        </a>
      );
    },
  },
  types: {
    picture: ({ value }: { value: Picture }) => (
      <figure className="mt-10">
        <ArticleImage
          image={value}
          sizes="(min-width: 768px) 44rem, 92vw"
          className="h-auto w-full rounded-[1.5rem] bg-linen"
        />
        {value.caption && <figcaption className="mt-3 text-center text-sm text-ink-soft">{value.caption}</figcaption>}
      </figure>
    ),
    divider: () => <hr className="mx-auto mt-12 w-24 border-t-2 border-sand/60" />,
  },
};

export function ArticleBody({ body }: { body: Article["body"] }) {
  return (
    <div className="text-[1.1rem] leading-[1.8] text-pretty text-ink-soft [&>:first-child]:mt-0">
      <PortableText value={body as Parameters<typeof PortableText>[0]["value"]} components={components} />
    </div>
  );
}
