import profilesContent from "@/content/profiles.json";
import type { Profile } from "@/content/schema";

/**
 * Full profiles by team member slug, in each person's own words.
 * Kept apart from `site.ts` because only the profile pages need them, so the bios stay out of the browser bundle.
 */
export const profiles = profilesContent as Record<string, Profile>;
