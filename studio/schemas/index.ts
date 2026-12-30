import { article } from "./article.ts";
import { contactInfo } from "./contact-info.ts";
import { faq } from "./faq.ts";
import { insurance } from "./insurance.ts";
import { teamMember } from "./team-member.ts";

/** Pages there is exactly one of, in the order the editor lists them. */
export const pages = [contactInfo, insurance, faq];
export const schemaTypes = [teamMember, article, ...pages];
export { article, teamMember };
