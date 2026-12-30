import type { z } from "zod";

import type { InsuranceBrand } from "../../src/content/options.ts";
import {
  profilesSchema,
  siteContentSchema,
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
  "posts": *[_id == "journal"][0].articles[]{title, summary, minutes, link},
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
export type QueryResult = {
  contact: Raw | null;
  plans: Raw[] | null;
  faqs: Raw[] | null;
  posts: Raw[] | null;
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

/** Checks everything at once, so one failed build lists every problem. */
export function toContent(result: QueryResult) {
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
    posts: result.posts?.map((post) => ({
      title: post.title,
      excerpt: post.summary,
      minutes: post.minutes,
      href: post.link,
    })),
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

  const problems = [
    ...(site.success ? [] : explain(site.error, { ...result, team: result.team })),
    ...(profiles.success ? [] : explain(profiles.error, rawProfiles)),
    ...members.filter(({ raw }) => !raw.photo?.asset).map(({ raw }) => `- "${raw.name}": needs a photo`),
  ];
  if (!site.success || !profiles.success || problems.length > 0) throw new ContentError(problems.join("\n"));

  return {
    site: site.data,
    profiles: profiles.data,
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
    {
      _id: "journal",
      _type: "journal",
      articles: keyed(
        site.posts.map(({ title, excerpt, minutes, href }) => ({
          _type: "article",
          title,
          summary: excerpt,
          minutes,
          link: href,
        })),
      ),
    },
    ...site.team.map(member),
  ];
}
