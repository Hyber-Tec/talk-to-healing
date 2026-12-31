import type { FaqFillIn, InsuranceBrand, Language } from "@/content/options";
import type { SiteContent, TeamMember } from "@/content/schema";
import siteContent from "@/content/site.json";

/**
 * The practice's public facts and page copy.
 * What the practice edits itself (contact details, team, insurance, FAQ, journal) comes from `src/content/`,
 * which `npm run content:pull` refreshes from the editor; the rest is written here.
 */

const content = siteContent as SiteContent;
const { phone, fax, email, address } = content.practice;

export const site = {
  name: "Talk To Heal Counseling Center",
  shortName: "Talk To Heal",
  tagline: "Your safe healing place",
  description:
    "Compassionate, culturally sensitive talk therapy for individuals, couples, families, and teens in Johns Creek, Georgia. Book a free 15-minute consultation.",
  url: "https://talktohealcounseling.com",
  phone: { display: phone, href: `tel:+1${phone.replace(/\D/g, "")}` },
  fax,
  email,
  address: {
    ...address,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${address.street} ${address.city} ${address.region} ${address.postalCode}`,
    ).replaceAll("%20", "+")}`,
  },
  legalName: "Talk To Heal Counseling Center LLC",
} as const;

/** The one action every page leads to. It opens ways to call or email, so it does not promise online booking. */
export const callToAction = "Start with a free call";

export const nav = [
  { label: "Our team", href: "#team" },
  { label: "Services", href: "#services" },
  { label: "Approach", href: "#approach" },
  { label: "Insurance", href: "#insurance" },
  { label: "FAQ", href: "#faq" },
] as const;

export type ServiceKey = "individual" | "couples" | "family" | "teens" | "groups" | "immigration";

export const services: { key: ServiceKey; title: string; body: string }[] = [
  {
    key: "individual",
    title: "Individual Therapy",
    body: "A space that is entirely yours. Untangle anxiety, low mood, stress, grief, or a season of change, and find your way back to the self you want to be.",
  },
  {
    key: "couples",
    title: "Couples Therapy",
    body: "Get to the roots of what keeps pulling you apart, then learn to listen, repair, and reconnect, together.",
  },
  {
    key: "family",
    title: "Family Therapy",
    body: "A family is one connected whole. We help every member feel heard across generations, cultures, and changes.",
  },
  {
    key: "teens",
    title: "Children, Teens & Young Adults",
    body: "Play, art, and talk-based care for the pressures of school, identity, friendships, and growing up between expectations and who you really are.",
  },
  {
    key: "groups",
    title: "Group Therapy & Support Groups",
    body: "Shared joy grows. Shared pain eases, like snow melting under the morning sun.",
  },
  {
    key: "immigration",
    title: "Immigration Evaluations",
    body: "Thorough, compassionate psychological evaluations for immigration court cases, written with the care your story deserves.",
  },
];

export type FocusKey = "lgbtq" | "culture" | "trauma" | "youth" | "faith";

export const focusAreas: { key: FocusKey; title: string; body: string }[] = [
  {
    key: "lgbtq",
    title: "LGBTQ+ & beyond",
    body: "Affirming care for every identity and every kind of love.",
  },
  {
    key: "culture",
    title: "Culturally sensitive",
    body: "Your background, language, and family story are part of the conversation, never a barrier to it.",
  },
  {
    key: "trauma",
    title: "Trauma-informed",
    body: "We move at a pace that feels safe, with choice and trust at the center.",
  },
  {
    key: "youth",
    title: "Teens & young adults",
    body: "Room to figure things out, without judgment.",
  },
  {
    key: "faith",
    title: "Faith-inclusive",
    body: "Bring your faith, your questions, or your doubt. All of it is welcome.",
  },
];

export const steps = [
  {
    title: "Reach out",
    body: "Call or email us to set up a free 15-minute consultation. Tell us a little about what is on your mind. There is no pressure and no commitment.",
    note: `Call ${site.phone.display}, or email us.`,
  },
  {
    title: "Find your fit",
    body: "We suggest the therapist whose experience, style, and background fit what you need. The right relationship matters most.",
    note: "You tell us what you need, and we suggest who fits.",
  },
  {
    title: "Begin at your pace",
    body: "In your first session, you and your therapist get to know each other and shape goals together. You decide what to share, and when.",
    note: "In person in Johns Creek, or online from home.",
  },
  {
    title: "Keep growing",
    body: "Along the way, you and your therapist look back at what is changing and adjust together, so therapy keeps fitting your life.",
    note: "Your goals, your pace, your progress.",
  },
] as const;

export type { TeamMember };

export const team = content.team;

export const clinicians = team.filter((member) => member.clinician);

/** The people behind the scenes: interns and office team. */
export const staff = team.filter((member) => !member.clinician);

/** Found by name, not by position, so reordering the team never puts someone else beside the founder's words. */
export const founder = team.find((member) => member.slug === "elly-jeong");

/** Every language spoken across the clinical team, English first, then by how many clinicians speak it. */
export const languages = (() => {
  const counts = new Map<Language, number>();
  for (const member of clinicians) {
    for (const language of member.languages) counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort(([a, ca], [b, cb]) => (a === "English" ? -1 : b === "English" ? 1 : cb - ca || a.localeCompare(b)))
    .map(([language]) => language);
})();

/** Every plan the practice accepts. */
export const plans = content.plans;

/** Each accepted plan's logo once, for plans we have a logo for. */
export const planBrands = [...new Set(plans.flatMap((plan) => plan.brand ?? []))];

/** One tile per company, with every plan of theirs we take, so no logo repeats. */
export const planTiles = (() => {
  const tiles = new Map<string, { brand?: InsuranceBrand; names: string[] }>();
  for (const { name, brand } of plans) {
    const tile = tiles.get(brand ?? name);
    // "Cigna" then "Cigna EAP" reads as "Cigna + EAP".
    if (tile) tile.names.push(name.replace(`${tile.names[0]} `, ""));
    else tiles.set(brand ?? name, { brand, names: [name] });
  }
  return [...tiles.values()];
})();

export const insurers = plans.map((plan) => plan.name);

export const crisis = {
  lifeline: { label: "988 Suicide & Crisis Lifeline", display: "988", href: "tel:988" },
  emergency: { display: "911", href: "tel:911" },
  georgia: { label: "Georgia Crisis & Access Line", display: "1-800-715-4225", href: "tel:+18007154225" },
} as const;

export const policies = {
  goodFaithEstimate:
    "Under the No Surprises Act, if you do not have insurance or are not using it, you have the right to receive a Good Faith Estimate of the expected cost of your care. Ask us for one before your first session.",
} as const;

const fillIns: Record<FaqFillIn, string> = {
  "plan count": String(plans.length),
  languages: listNames(languages),
  "billing email": email.billing,
};

export const faqs = [
  ...content.faqs.map(({ question, answer }) => ({
    question,
    answer: answer.replace(/\{([^{}]*)\}/g, (match, name) => fillIns[name as FaqFillIn] ?? match),
  })),
  // Crisis guidance is written here, not in the editor, so it can never be removed or mistyped.
  {
    question: "What if I need help right now?",
    answer: `${site.shortName} is not a crisis service. If you are in danger or thinking about harming yourself, call or text 988, call 911, or call the Georgia Crisis & Access Line at 1-800-715-4225, available 24/7.`,
  },
];

/** "A", "A and B", or "A, B, and C". */
export function listNames(names: string[]) {
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
}

export function findMember(slug: string) {
  return team.find((member) => member.slug === slug);
}
