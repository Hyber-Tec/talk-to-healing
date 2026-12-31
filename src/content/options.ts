/** Choices shared by the website and the editor in studio/, so the two can never drift apart. */

/** Insurance brands with their logo in public/insurance/ and its width-to-height ratio. */
export const insuranceBrands = {
  aetna: { name: "Aetna", file: "aetna.svg", ratio: 5.07 },
  bcbs: { name: "BlueCross BlueShield", file: "bcbs.svg", ratio: 5.13 },
  carelon: { name: "Carelon Behavioral Health", file: "carelon.svg", ratio: 3.79 },
  champva: { name: "CHAMPVA", file: "champva.png", ratio: 1.92 },
  cigna: { name: "Cigna Healthcare", file: "cigna.svg", ratio: 1.83 },
  curative: { name: "Curative", file: "curative.svg", ratio: 4.75 },
  evernorth: { name: "Evernorth", file: "evernorth.svg", ratio: 5.39 },
  humana: { name: "Humana", file: "humana.svg", ratio: 4.78 },
  kaiser: { name: "Kaiser Permanente", file: "kaiser.svg", ratio: 8.83 },
  lyra: { name: "Lyra Health", file: "lyra.svg", ratio: 1.71 },
  medicare: { name: "Medicare", file: "medicare.svg", ratio: 6.97 },
  oscar: { name: "Oscar", file: "oscar.svg", ratio: 4.16 },
  tricare: { name: "TRICARE", file: "tricare.svg", ratio: 1.98 },
  uhc: { name: "UnitedHealthcare", file: "uhc.svg", ratio: 3.14 },
} as const;
export type InsuranceBrand = keyof typeof insuranceBrands;

/** "Hello" in each language a therapist can list, with the language's own name. */
export const greetings = {
  English: { hello: "Hello", native: "English", code: "en" },
  Korean: { hello: "안녕하세요", native: "한국어", code: "ko" },
  Japanese: { hello: "こんにちは", native: "日本語", code: "ja" },
  Spanish: { hello: "Hola", native: "Español", code: "es" },
  Tamil: { hello: "வணக்கம்", native: "தமிழ்", code: "ta" },
  Malayalam: { hello: "നമസ്കാരം", native: "മലയാളം", code: "ml" },
  Hindi: { hello: "नमस्ते", native: "हिन्दी", code: "hi" },
  Gujarati: { hello: "નમસ્તે", native: "ગુજરાતી", code: "gu" },
  Indonesian: { hello: "Halo", native: "Bahasa Indonesia", code: "id" },
  Mandarin: { hello: "你好", native: "中文", code: "zh" },
  Cantonese: { hello: "你好", native: "廣東話", code: "yue" },
  Vietnamese: { hello: "Xin chào", native: "Tiếng Việt", code: "vi" },
  Portuguese: { hello: "Olá", native: "Português", code: "pt" },
  French: { hello: "Bonjour", native: "Français", code: "fr" },
} as const;
export type Language = keyof typeof greetings;
export const languageOptions = Object.keys(greetings) as Language[];

/**
 * An article's web address. Any alphabet, since the practice also writes in Korean, Chinese, and more;
 * only characters that mean something else in an address are out.
 */
export const articleSlugPattern = /^[^\s/\\?#%&"'<>]+$/u;

/** Words in curly braces that fill themselves in inside FAQ answers. */
export const faqFillIns = ["plan count", "languages", "billing email"] as const;
export type FaqFillIn = (typeof faqFillIns)[number];

/** Curly-brace words in a text that nothing fills in, such as a misspelled one. */
export function unknownFillIns(text: string) {
  return [...text.matchAll(/\{([^{}]*)\}/g)]
    .map((match) => match[1])
    .filter((name) => !(faqFillIns as readonly string[]).includes(name));
}
