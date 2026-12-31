import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { PiUsersThree } from "react-icons/pi";
import { defineArrayMember, defineField, defineType } from "sanity";

import { languageOptions } from "../../src/content/options.ts";

const shortList = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: "array",
    group: "profile",
    description,
    of: [defineArrayMember({ type: "string" })],
    validation: (rule) => rule.unique(),
  });

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  icon: PiUsersThree,
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "profile", title: "Profile page" },
  ],
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "teamMember", newItemPosition: "after" }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      group: "basics",
      description:
        "A tall photo works best. Use the crop button to choose what stays in view, and put the circle on the face: small round pictures are cut from it.",
      options: { hotspot: true, accept: "image/*" },
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: "credentials",
      title: "Credentials",
      type: "string",
      group: "basics",
      description: "Shown after the name, such as LCSW. Leave empty for office staff.",
    }),
    defineField({
      name: "role",
      title: "Job title",
      type: "string",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seesClients",
      title: "Sees clients",
      type: "boolean",
      group: "basics",
      description: "On: listed with the therapists and can be booked. Off: listed with interns and office team.",
      initialValue: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "focus",
      title: "Focus",
      type: "string",
      group: "basics",
      description: "One short line for their card, without a period at the end.",
    }),
    defineField({
      name: "languages",
      title: "Languages",
      type: "array",
      group: "basics",
      description: "Speaks another language? Ask your web person to add it to this list.",
      of: [defineArrayMember({ type: "string" })],
      options: { list: languageOptions.map((language) => ({ title: language, value: language })), layout: "grid" },
      initialValue: ["English"],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "text",
      rows: 14,
      group: "profile",
      description: "Leave an empty line between paragraphs. The first paragraph is shown larger.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "bioKorean", title: "Bio in Korean", type: "text", rows: 6, group: "profile" }),
    defineField({
      name: "headline",
      title: "Personal headline",
      type: "string",
      group: "profile",
      description: "Optional. A short line in their own words, shown under the name.",
    }),
    shortList("specialties", "Specialties", "Short labels, such as Anxiety."),
    shortList("approaches", "Approaches", "Short labels, such as CBT."),
    shortList("education", "Education", "One degree per line."),
    shortList("certifications", "Certifications and memberships", "One per line."),
    defineField({
      name: "note",
      title: "Note by the name",
      type: "string",
      group: "profile",
      description: "Optional. For example: Practicing under supervision toward full licensure.",
    }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      group: "profile",
      description: "Optional. Left empty, it is made from the name. Changing it breaks links people already have.",
      options: { source: "name", maxLength: 60 },
      validation: (rule) =>
        rule.custom((slug) =>
          !slug?.current || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug.current)
            ? true
            : "Use lowercase letters, numbers, and dashes only.",
        ),
    }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});
