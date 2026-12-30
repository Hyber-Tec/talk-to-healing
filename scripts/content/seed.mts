/** Writes studio/seed/content.ndjson from the committed content, to fill a new Sanity project once. */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { profilesSchema, siteContentSchema } from "../../src/content/schema.ts";
import { toDocuments } from "./sanity.mts";

const root = path.resolve(import.meta.dirname, "../..");
const read = async (file: string) => JSON.parse(await readFile(path.join(root, "src/content", file), "utf8"));

const documents = toDocuments(
  siteContentSchema.parse(await read("site.json")),
  profilesSchema.parse(await read("profiles.json")),
  (slug) => pathToFileURL(path.join(root, `public/photos/${slug}.jpg`)).href,
);
const target = path.join(root, "studio/seed/content.ndjson");
await mkdir(path.dirname(target), { recursive: true });
await writeFile(target, `${documents.map((document) => JSON.stringify(document)).join("\n")}\n`);
console.log(`Wrote ${documents.length} documents to ${path.relative(root, target)}`);
