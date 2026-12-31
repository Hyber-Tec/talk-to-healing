import { PiQuestion } from "react-icons/pi";
import { defineArrayMember, defineField, defineType } from "sanity";

import { faqFillIns, unknownFillIns } from "../../src/content/options.ts";
import { noRepeats } from "./rules.ts";

const braces = faqFillIns.map((name) => `{${name}}`).join(", ");

export const faq = defineType({
  name: "faq",
  title: "Questions (FAQ)",
  type: "document",
  icon: PiQuestion,
  fields: [
    defineField({
      name: "questions",
      title: "Questions and answers",
      type: "array",
      description:
        "Drag to reorder. The site always adds a last question with the crisis lines, which is not edited here.",
      validation: (rule) => rule.required().min(1).custom(noRepeats("question", "question")),
      of: [
        defineArrayMember({
          name: "entry",
          title: "Question",
          type: "object",
          fields: [
            defineField({
              name: "question",
              title: "Question",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 5,
              description: `These fill themselves in: ${braces}. Keep the curly braces.`,
              validation: (rule) =>
                rule.required().custom((answer: string | undefined) => {
                  const [unknown] = unknownFillIns(answer ?? "");
                  return unknown === undefined || `{${unknown}} does not fill in. You can use ${braces}.`;
                }),
            }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Questions (FAQ)" }) },
});
