import { PiPhone } from "react-icons/pi";
import { defineField, defineType, type StringRule } from "sanity";

const phone = (rule: StringRule) =>
  rule.required().regex(/^\d{3}-\d{3}-\d{4}$/, { name: "phone number, like 404-369-3838" });

export const contactInfo = defineType({
  name: "contactInfo",
  title: "Contact info",
  type: "document",
  icon: PiPhone,
  fields: [
    defineField({ name: "phone", title: "Phone", type: "string", validation: phone }),
    defineField({ name: "fax", title: "Fax", type: "string", validation: phone }),
    defineField({
      name: "generalEmail",
      title: "General email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "billingEmail",
      title: "Billing email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "street",
      title: "Street and suite",
      type: "string",
      description: "The map link updates by itself.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "city",
      title: "City",
      type: "string",
      description: "Moving to another city? Some page text mentions Johns Creek too, so let your web person know.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "state", title: "State", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "zip",
      title: "ZIP code",
      type: "string",
      validation: (rule) => rule.required().regex(/^\d{5}$/, { name: "5-digit ZIP code" }),
    }),
  ],
  preview: { prepare: () => ({ title: "Contact info" }) },
});
