import { PiArticle, PiImage, PiMinus } from "react-icons/pi";
import { defineArrayMember, defineField, defineType } from "sanity";

import { articleSlugPattern } from "../../src/content/options.ts";

const alt = defineField({
  name: "alt",
  title: "Describe the picture",
  type: "string",
  description: "For people who cannot see it. For example: Two chairs by a sunny window.",
  validation: (rule) =>
    rule.custom((value, { parent }) =>
      (parent as { asset?: unknown } | undefined)?.asset && !value?.trim() ? "Please describe the picture." : true,
    ),
});

const today = () => new Date().toLocaleDateString("en-CA");

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  icon: PiArticle,
  orderings: [{ name: "newest", title: "Newest first", by: [{ field: "date", direction: "desc" }] }],
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "summary",
      title: "Short summary",
      type: "text",
      rows: 3,
      description: "One or two sentences, shown in lists and search results.",
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: "body",
      title: "Article",
      type: "array",
      description: "Write here, or paste from Google Docs or Word. Use + to add a picture or a dividing line.",
      validation: (rule) => rule.required(),
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Text", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Small heading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullets", value: "bullet" },
            { title: "Numbers", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [
              {
                name: "link",
                title: "Link",
                type: "object",
                fields: [
                  defineField({
                    name: "href",
                    title: "Address",
                    type: "url",
                    description: "Paste the full address, starting with https://. For email, start with mailto:",
                    validation: (rule) => rule.required().uri({ scheme: ["https", "http", "mailto", "tel"] }),
                  }),
                ],
              },
            ],
          },
        }),
        defineArrayMember({
          name: "picture",
          title: "Picture",
          type: "image",
          icon: PiImage,
          options: { hotspot: true, accept: "image/*" },
          validation: (rule) => rule.required().assetRequired(),
          fields: [alt, defineField({ name: "caption", title: "Caption (optional)", type: "string" })],
        }),
        defineArrayMember({
          name: "divider",
          title: "Dividing line",
          type: "object",
          icon: PiMinus,
          // Sanity needs an object to have a field; this one has nothing to fill in.
          fields: [defineField({ name: "line", type: "boolean", hidden: true, initialValue: true })],
          preview: { prepare: () => ({ title: "Dividing line" }) },
        }),
      ],
    }),
    defineField({
      name: "cover",
      title: "Cover picture (optional)",
      type: "image",
      description:
        "A wide picture for the top of the article and the journal list. Without one, lists use the article's first picture.",
      options: { hotspot: true, accept: "image/*" },
      fields: [alt],
    }),
    defineField({
      name: "author",
      title: "Written by",
      type: "reference",
      to: [{ type: "teamMember" }],
      // Weak, so an article never stops someone from being taken off the team page.
      weak: true,
      options: { disableNew: true },
    }),
    defineField({
      name: "date",
      title: "Date",
      type: "date",
      description: "Articles are shown newest first. The newest four are on the home page.",
      options: { dateFormat: "MMMM D, YYYY" },
      initialValue: today,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      description: "Optional. Left empty, it is made from the title. Changing it breaks links people already have.",
      options: { source: "title", maxLength: 200 },
      validation: (rule) =>
        rule.custom((slug) =>
          !slug?.current || articleSlugPattern.test(slug.current)
            ? true
            : "Leave out spaces and symbols. Dashes are fine.",
        ),
    }),
  ],
  preview: {
    select: { title: "title", date: "date", media: "cover" },
    prepare: ({ title, date, media }) => ({ title, subtitle: date, media }),
  },
});
