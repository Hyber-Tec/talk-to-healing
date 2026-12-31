import { PiShieldCheck } from "react-icons/pi";
import { defineArrayMember, defineField, defineType } from "sanity";

import { insuranceBrands, type InsuranceBrand } from "../../src/content/options.ts";
import { noRepeats } from "./rules.ts";

export const insurance = defineType({
  name: "insurance",
  title: "Insurance",
  type: "document",
  icon: PiShieldCheck,
  fields: [
    defineField({
      name: "plans",
      title: "Plans you accept",
      type: "array",
      description: "Drag to reorder. The number of plans shown on the site updates by itself.",
      validation: (rule) => rule.required().min(1).custom(noRepeats("name", "plan")),
      of: [
        defineArrayMember({
          name: "plan",
          title: "Plan",
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Plan name",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "logo",
              title: "Logo",
              type: "string",
              description: "Leave empty if the company is not listed. The site shows the name with a simple icon.",
              options: {
                list: Object.entries(insuranceBrands).map(([value, { name }]) => ({ value, title: name })),
              },
            }),
          ],
          preview: {
            select: { title: "name", logo: "logo" },
            prepare: ({ title, logo }) => ({
              title,
              subtitle: logo ? `${insuranceBrands[logo as InsuranceBrand].name} logo` : "No logo",
            }),
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Insurance" }) },
});
