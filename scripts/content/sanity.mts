import type { z } from "zod";

import { createImageUrlBuilder } from "@sanity/image-url";

import type { InsuranceBrand } from "../../src/content/options.ts";
import {
  articlesSchema,
  profilesSchema,
  siteContentSchema,
  type Article,
  type ArticleImage,
  type Profile,
  type SiteContent,
  type TeamMember,
} from "../../src/content/schema.ts";

/** Translates between the editor's documents (studio/schemas) and the content files the site is built from. */

/** Everything the site needs, in one request. `path("drafts.**")` leaves unpublished drafts out. */
export const contentQuery = `{
  "contact": *[_id == "contactInfo"][0]{phone, fax, generalEmail, billingEmail, street, city, state, zip},
  "plans": *[_id == "insurance"][0].plans[]{name, logo},
  "faqs": *[_id == "faq"][0].questions[]{question, answer},
  "articles": *[_type == "article" && !(_id in path("drafts.**"))] | order(date desc, _createdAt desc) {
    title, "slug": slug.current, date, summary, cover, body, "author": author->{name, "slug": slug.current}
  },
  "team": *[_type == "teamMember" && !(_id in path("drafts.**"))] | order(orderRank asc) {
    name, "slug": slug.current, credentials, role, seesClients, focus, languages, headline, bio, bioKorean,
    specialties, approaches, education, certifications, note, photo{asset, crop, hotspot}
  }
}`;

export type Photo = {
  asset?: { _ref: string };
  crop?: { top: number; bottom: number; left: number; right: number };
  hotspot?: { x: number; y: number; width: number; height: number };
};
type Raw = Record<string, unknown>;
type RawMember = Raw & { name?: string; slug?: string; photo?: Photo };
type RawImage = Photo & { alt?: string; caption?: string };
type RawBlock = Raw & { _type: string; _key: string; children?: { text?: string }[] };
type RawArticle = Raw & {
  title?: string;
  slug?: string;
  cover?: RawImage;
  body?: RawBlock[];
  author?: { name?: string; slug?: string };
};
export type QueryResult = {
  contact: Raw | null;
  plans: Raw[] | null;
  faqs: Raw[] | null;
  articles: RawArticle[];
  team: RawMember[];
};

/** The editor leaves cleared fields behind as null, "" or []; the site treats all of them as absent. */
function present<T>(value: T) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string") return value.trim() || undefined;
  if (Array.isArray(value)) return value.length > 0 ? value : undefined;
  return value;
}

/** One paragraph per line, however many blank lines someone leaves between them. */
function paragraphs(value: unknown) {
  if (typeof value !== "string") return undefined;
  return present(
    value
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean),
  );
}

/** "Renée O'Neil" becomes "renee-oneil". */
export function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The same for an article, keeping every alphabet's letters: "첫걸음, 왜?" becomes "첫걸음-왜". */
const slugifyTitle = (title: string) =>
  title
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’.]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const scripts: [RegExp, string][] = [
  [/\p{Script=Hangul}/gu, "ko"],
  [/[\p{Script=Hiragana}\p{Script=Katakana}]/gu, "ja"],
  [/\p{Script=Han}/gu, "zh"],
  [/\p{Script=Devanagari}/gu, "hi"],
  [/\p{Script=Tamil}/gu, "ta"],
  [/\p{Script=Malayalam}/gu, "ml"],
  [/\p{Script=Gujarati}/gu, "gu"],
];

/** Judged by the alphabet most of the text uses, so an English article quoting a Korean phrase stays English. */
function languageOf(text: string) {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  return scripts.find(([script]) => (text.match(script)?.length ?? 0) > letters * 0.2)?.[1] ?? "en";
}

const segmenter = new Intl.Segmenter("en", { granularity: "word" });

/** Counts words in languages that write without spaces, too. */
const wordCount = (text: string) => [...segmenter.segment(text)].filter(({ isWordLike }) => isWordLike).length;

/** Drops absent keys, so optional facts are missing rather than undefined. */
function compact<T extends object>(value: T) {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as T;
}

/** Says which entry is wrong in the words the editor uses, not as an array index. */
function explain(error: z.ZodError, root: unknown) {
  return error.issues.map((issue) => {
    let at: unknown = root;
    const where = issue.path.map((key) => {
      at = (at as Raw | undefined)?.[key as string];
      const entry = at as Raw | undefined;
      const label = typeof key === "number" ? (entry?.name ?? entry?.question ?? entry?.title) : undefined;
      return label ? `"${label}"` : typeof key === "number" ? `#${key + 1}` : String(key);
    });
    return `- ${where.join(" > ")}: ${issue.message}`;
  });
}

export class ContentError extends Error {}

type Source = { projectId: string; dataset: string };

/** The picture's address and size after the crop chosen in the editor; asset IDs end in its size, "-1200x800-jpg". */
function toImage(source: Source, image: RawImage | undefined): Partial<ArticleImage> | undefined {
  const size = image?.asset?._ref.match(/-(\d+)x(\d+)-\w+$/);
  if (!image || !size) return undefined;
  const { left = 0, right = 0, top = 0, bottom = 0 } = image.crop ?? {};
  return compact({
    src: createImageUrlBuilder(source)
      .image(image as Parameters<ReturnType<typeof createImageUrlBuilder>["image"]>[0])
      .url(),
    width: Math.round(Number(size[1]) * (1 - left - right)),
    height: Math.round(Number(size[2]) * (1 - top - bottom)),
    alt: present(image.alt),
    caption: present(image.caption),
  });
}

/**
 * The square to cut for someone's small round picture: their face, from the focus point set in the editor,
 * with room for hair and shoulders. Without one, where a face usually is in a portrait.
 */
export function faceSquare({ asset, hotspot }: Photo) {
  const [width, height] = asset!._ref
    .match(/-(\d+)x(\d+)-\w+$/)!
    .slice(1)
    .map(Number);
  const { x, y, width: w, height: h } = hotspot ?? { x: 0.5, y: 0.4, width: 0.34, height: 0.25 };
  const side = Math.round(Math.min(width, height, Math.max(w * width, h * height) * 1.75));
  const within = (start: number, room: number) => Math.round(Math.min(Math.max(start, 0), room));
  return {
    left: within(x * width - side / 2, width - side),
    top: within(y * height - side * 0.54, height - side),
    side,
  };
}

const blockText = (block: RawBlock) => (block.children ?? []).map((child) => child.text ?? "").join("");

function toArticle(source: Source, raw: RawArticle) {
  const body = (raw.body ?? [])
    // An empty line in the editor is spacing, which the page's own layout already gives, and a picture
    // frame nobody filled has nothing to show.
    .filter((block) =>
      block._type === "block" ? blockText(block).trim() : block._type !== "picture" || (block as RawImage).asset,
    )
    .map((block) => {
      const { _type, _key } = block;
      if (_type === "picture") return { _type, _key, ...toImage(source, block as RawImage) };
      return _type === "divider" ? { _type, _key } : block;
    });
  const text = (raw.body ?? []).map(blockText).join(" ");
  return compact({
    slug: present(raw.slug) ?? slugifyTitle(raw.title ?? ""),
    title: raw.title,
    lang: languageOf(text),
    date: raw.date,
    summary: raw.summary,
    minutes: Math.max(1, Math.round(wordCount(text) / 220)),
    author: raw.author?.name
      ? { name: raw.author.name, slug: present(raw.author.slug) ?? slugify(raw.author.name) }
      : undefined,
    cover: toImage(source, raw.cover),
    body,
  });
}

/** Checks everything at once, so one failed build lists every problem. */
export function toContent(result: QueryResult, source: Source) {
  const contact = result.contact ?? {};
  const members = result.team.map((raw) => ({ raw, slug: present(raw.slug) ?? slugify(raw.name ?? "") }));

  const site = siteContentSchema.safeParse({
    practice: {
      phone: contact.phone,
      fax: contact.fax,
      email: { general: contact.generalEmail, billing: contact.billingEmail },
      address: { street: contact.street, city: contact.city, region: contact.state, postalCode: contact.zip },
    },
    team: members.map(({ raw, slug }) =>
      compact({
        slug,
        name: raw.name,
        credentials: present(raw.credentials),
        role: raw.role,
        focus: present(raw.focus),
        languages: raw.languages,
        clinician: raw.seesClients,
      }),
    ),
    plans: result.plans?.map((plan) => compact({ name: plan.name, brand: present(plan.logo) })),
    faqs: result.faqs,
  });
  const rawProfiles = Object.fromEntries(
    members.map(({ raw, slug }) => [
      slug,
      compact({
        headline: present(raw.headline),
        bio: paragraphs(raw.bio),
        bioKorean: paragraphs(raw.bioKorean),
        specialties: raw.specialties ?? [],
        approaches: raw.approaches ?? [],
        education: raw.education ?? [],
        credentials: present(raw.certifications),
        note: present(raw.note),
      }),
    ]),
  );
  const profiles = profilesSchema.safeParse(rawProfiles);
  const rawArticles = result.articles.map((article) => toArticle(source, article));
  const articles = articlesSchema.safeParse(rawArticles);

  const problems = [
    ...(site.success ? [] : explain(site.error, { ...result, team: result.team })),
    ...(profiles.success ? [] : explain(profiles.error, rawProfiles)),
    ...(articles.success ? [] : explain(articles.error, rawArticles)),
    ...members.filter(({ raw }) => !raw.photo?.asset).map(({ raw }) => `- "${raw.name}": needs a photo`),
  ];
  if (!site.success || !profiles.success || !articles.success || problems.length > 0)
    throw new ContentError(problems.join("\n"));

  return {
    site: site.data,
    profiles: profiles.data,
    articles: articles.data satisfies Article[],
    photos: members.map(({ raw, slug }) => ({ slug, photo: raw.photo as Photo })),
  };
}

const keyed = <T extends object>(items: T[]) => items.map((item, index) => ({ _key: `item${index}`, ...item }));

/** A LexoRank, the sort key the editor's drag-and-drop team list uses, with room to move people between. */
const rank = (index: number) => `0|${((index + 1) * 36 ** 4).toString(36).padStart(6, "0")}:`;

/** The editor's starting documents, made from the content already on the site. */
export function toDocuments(site: SiteContent, profiles: Record<string, Profile>, photoUrl: (slug: string) => string) {
  const { phone, fax, email, address } = site.practice;
  const member = ({ slug, name, credentials, role, focus, languages, clinician }: TeamMember, index: number) => {
    const {
      headline,
      bio,
      bioKorean,
      specialties,
      approaches,
      education,
      credentials: certifications,
      note,
    } = profiles[slug];
    return compact({
      _id: `team-${slug}`,
      _type: "teamMember",
      orderRank: rank(index),
      name,
      slug: { _type: "slug", current: slug },
      credentials,
      role,
      seesClients: clinician,
      focus,
      languages,
      photo: { _type: "image", _sanityAsset: `image@${photoUrl(slug)}` },
      headline,
      bio: bio.join("\n\n"),
      bioKorean: bioKorean?.join("\n\n"),
      specialties,
      approaches,
      education,
      certifications,
      note,
    });
  };
  return [
    {
      _id: "contactInfo",
      _type: "contactInfo",
      phone,
      fax,
      generalEmail: email.general,
      billingEmail: email.billing,
      street: address.street,
      city: address.city,
      state: address.region,
      zip: address.postalCode,
    },
    {
      _id: "insurance",
      _type: "insurance",
      plans: keyed(
        site.plans.map(({ name, brand }) =>
          compact({ _type: "plan", name, logo: brand as InsuranceBrand | undefined }),
        ),
      ),
    },
    { _id: "faq", _type: "faq", questions: keyed(site.faqs.map((faq) => ({ _type: "entry", ...faq }))) },
    ...site.team.map(member),
  ];
}
