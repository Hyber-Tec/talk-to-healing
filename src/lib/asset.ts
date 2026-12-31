/**
 * Prefixes a file in `public/` with the deploy's base path.
 * next/image does not add `basePath` to `src` on its own, so every public asset goes through here
 * (the GitHub Pages preview serves the site from a sub-path; the production domain uses none).
 */
export function asset(path: `/${string}`) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}

/** A team member's 4:5 portrait in public/photos/. */
export function photoOf(slug: string) {
  return asset(`/photos/${slug}.jpg`);
}

/** A close-up of their face, for small round pictures. */
export function faceOf(slug: string) {
  return asset(`/photos/faces/${slug}.jpg`);
}
