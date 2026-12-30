import { contactInfo } from "./contact-info.ts";
import { faq } from "./faq.ts";
import { insurance } from "./insurance.ts";
import { journal } from "./journal.ts";
import { teamMember } from "./team-member.ts";

/** Pages there is exactly one of, in the order the editor lists them. */
export const pages = [contactInfo, insurance, faq, journal];
export const schemaTypes = [teamMember, ...pages];
export { teamMember };
