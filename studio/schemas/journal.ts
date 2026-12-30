import { PiArticle } from "react-icons/pi";
import { defineArrayMember, defineField, defineType } from "sanity";

import { maxPosts } from "../../src/content/options.ts";
import { noRepeats } from "./rules.ts";

export const journal = defineType({
  name: "journal",
  title: "Journal articles",
  type: "document",
  icon: PiArticle,
  fields: [
    defineField({
      name: "articles",
      title: "Articles on the home page",
      type: "array",
      description: `Up to ${maxPosts}. The first one is shown large, so put your newest or favorite at the top.`,
      validation: (rule) => rule.required().min(1).max(maxPosts).custom(noRepeats("link", "article")),
      of: [
        defineArrayMember({
          name: "article",
          title: "Article",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "summary",
              title: "Short summary",
              type: "text",
              rows: 3,
              description: "One or two sentences. Only the first article shows it.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "minutes",
              title: "Minutes to read",
              type: "number",
              validation: (rule) => rule.required().integer().positive(),
            }),
            defineField({
              name: "link",
              title: "Link to the article",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["https"] }),
            }),
          ],
          preview: { select: { title: "title", subtitle: "link" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Journal articles" }) },
});
