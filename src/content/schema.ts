import { z } from "zod";

import { insuranceBrands, languageOptions, maxPosts, unknownFillIns, type InsuranceBrand } from "./options.ts";

/**
 * The shape of everything the practice can edit. `npm run content:pull` checks each edit against it before
 * a build, so a bad one stops the deploy and the live site stays as it was.
 */
const text = z.string().trim().min(1);
const phone = z.string().regex(/^\d{3}-\d{3}-\d{4}$/, "must look like 404-369-3838");
const unique = (values: string[]) => new Set(values).size === values.length;
const uniqueList = z.array(text).refine(unique, "lists the same thing twice");

export const memberSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "needs a web address made of plain letters, like jane-doe"),
  name: text,
  credentials: text.optional(),
  role: text,
  /** One line drawn from the clinician's own bio. */
  focus: text.optional(),
  languages: z.array(z.enum(languageOptions)).min(1).refine(unique, "lists the same language twice"),
  clinician: z.boolean(),
});

export const siteContentSchema = z.strictObject({
  practice: z.strictObject({
    phone,
    fax: phone,
    email: z.strictObject({ general: z.email(), billing: z.email() }),
    address: z.strictObject({ street: text, city: text, region: text, postalCode: z.string().regex(/^\d{5}$/) }),
  }),
  team: z
    .array(memberSchema)
    .refine((team) => team.some((member) => member.clinician), "needs at least one therapist")
    .refine((team) => unique(team.map((member) => member.slug)), "has two people with the same web address"),
  plans: z
    .array(
      z.strictObject({
        name: text,
        /** Absent when we have no logo for the plan; the site then shows its name. */
        brand: z.enum(Object.keys(insuranceBrands) as InsuranceBrand[]).optional(),
      }),
    )
    .min(1)
    .refine((plans) => unique(plans.map((plan) => plan.name)), "lists the same plan twice"),
  faqs: z
    .array(
      z.strictObject({
        question: text,
        answer: text.refine((answer) => unknownFillIns(answer).length === 0, "has an unknown {fill-in}"),
      }),
    )
    .min(1)
    .refine((faqs) => unique(faqs.map((faq) => faq.question)), "asks the same question twice"),
  posts: z
    .array(
      z.strictObject({ title: text, excerpt: text, minutes: z.int().positive(), href: z.url({ protocol: /^https$/ }) }),
    )
    .min(1)
    .max(maxPosts)
    .refine((posts) => unique(posts.map((post) => post.href)), "links to the same article twice"),
});

export const profileSchema = z.strictObject({
  /** A short line set above the bio, when the person wrote one. */
  headline: text.optional(),
  bio: z.array(text).min(1),
  /** Paragraphs the person wrote in Korean, shown with lang="ko". */
  bioKorean: z.array(text).min(1).optional(),
  specialties: uniqueList,
  approaches: uniqueList,
  education: uniqueList,
  credentials: uniqueList.min(1).optional(),
  /** Shown near the name, for example for clinicians practicing under supervision. */
  note: text.optional(),
});

export const profilesSchema = z.record(z.string(), profileSchema);

export type SiteContent = z.infer<typeof siteContentSchema>;
export type TeamMember = SiteContent["team"][number];
export type Profile = z.infer<typeof profileSchema>;
