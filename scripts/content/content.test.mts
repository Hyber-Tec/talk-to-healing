import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { evaluate, parse } from "groq-js";

import siteJson from "../../src/content/site.json" with { type: "json" };
import profilesJson from "../../src/content/profiles.json" with { type: "json" };
import { profilesSchema, siteContentSchema } from "../../src/content/schema.ts";
import { pull } from "./pull.mts";
import { ContentError, contentQuery, slugify, toContent, toDocuments, type QueryResult } from "./sanity.mts";

const site = siteContentSchema.parse(siteJson);
const profiles = profilesSchema.parse(profilesJson);
type Doc = Record<string, unknown> & { _id: string };

/** The seeded documents as Sanity stores them: uploaded photos become asset references. */
function dataset() {
  const documents = toDocuments(site, profiles, (slug) => `file:///${slug}.jpg`) as unknown as Doc[];
  return documents.map((doc, index) =>
    doc._type === "teamMember"
      ? { ...doc, photo: { _type: "image", asset: { _ref: `image-${String(index).padStart(40, "a")}-800x1000-jpg` } } }
      : doc,
  );
}
const member = (documents: Doc[], slug: string) => documents.find((doc) => doc._id === `team-${slug}`)!;
const page = (documents: Doc[], id: string) => documents.find((doc) => doc._id === id)!;
const query = async (documents: Doc[]) =>
  (await (await evaluate(parse(contentQuery), { dataset: documents })).get()) as QueryResult;
const problems = async (documents: Doc[]) => {
  const result = await query(documents);
  try {
    toContent(result);
  } catch (error) {
    assert.ok(error instanceof ContentError, String(error));
    return error.message;
  }
  return assert.fail("the content was accepted");
};

test("the seeded editor gives back exactly the content on the site", async () => {
  const content = toContent(await query(dataset().reverse()));
  assert.deepEqual(content.site, site);
  assert.deepEqual(content.profiles, profiles);
});

test("drafts stay off the site, and cleared fields count as absent", async () => {
  const documents = dataset();
  Object.assign(member(documents, "elly-jeong"), { credentials: "", focus: null, certifications: [] });
  documents.push({ ...member(documents, "calvin-go"), _id: "drafts.team-calvin-go", name: "Unfinished" });
  const content = toContent(await query(documents));
  assert.equal(content.site.team.length, site.team.length);
  assert.ok(!content.site.team.some(({ name }) => name === "Unfinished"));
  const elly = content.site.team.find(({ slug }) => slug === "elly-jeong")!;
  assert.ok(!("credentials" in elly) && !("focus" in elly));
});

test("a new person needs no web address, and paragraphs survive stray blank lines", async () => {
  const documents = dataset();
  documents.push({
    ...member(documents, "calvin-go"),
    _id: "new",
    orderRank: "0|zzzzzz:",
    name: "Renée O'Neil",
    slug: undefined,
    bio: "One.\n\n\n  Two.  \n",
  });
  const content = toContent(await query(documents));
  assert.equal(content.site.team.at(-1)?.slug, "renee-oneil");
  assert.deepEqual(content.profiles["renee-oneil"].bio, ["One.", "Two."]);
  assert.equal(slugify("Aria  Minjee Son "), "aria-minjee-son");
});

test("bad content is refused, naming every problem", async () => {
  const documents = dataset();
  Object.assign(page(documents, "contactInfo"), { phone: "call us" });
  Object.assign(member(documents, "calvin-go"), { photo: undefined, bio: " " });
  (page(documents, "faq").questions as { answer: string }[])[1].answer = "We take {plan cuont} plans.";
  const message = await problems(documents);
  for (const expected of ["phone", '"Calvin Go": needs a photo', "calvin-go > bio", '"Do you take my insurance?"'])
    assert.ok(message.includes(expected), `${expected} missing from:\n${message}`);
});

test("two people cannot share a web address, and a missing page is reported", async () => {
  const documents = dataset();
  documents.push({ ...member(documents, "calvin-go"), _id: "twin" });
  assert.match(await problems(documents), /same web address/);
  assert.match(await problems(dataset().filter((doc) => doc._id !== "insurance")), /plans/);
});

test("pulling writes content and photos, removes departed people's photos, and changes nothing on failure", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "content-"));
  t.after(() => rm(root, { recursive: true }));
  await mkdir(path.join(root, "public/photos"), { recursive: true });
  await mkdir(path.join(root, "src/content"), { recursive: true });
  await writeFile(path.join(root, "public/photos/departed.jpg"), "old");

  const source = { projectId: "test1234", dataset: "production", apiVersion: "2026-12-01" };
  const requested: URL[] = [];
  let documents = dataset();
  let photosWork = false;
  const fetcher = (async (input: string | URL) => {
    const url = new URL(input);
    requested.push(url);
    if (url.hostname === "test1234.api.sanity.io") return Response.json({ result: await query(documents) });
    return photosWork ? new Response("photo") : new Response("", { status: 503 });
  }) as typeof fetch;

  await assert.rejects(pull({ source, root, fetcher }), /503/);
  assert.deepEqual(await readdir(path.join(root, "public/photos")), ["departed.jpg"]);
  assert.deepEqual(await readdir(path.join(root, "src/content")), []);

  photosWork = true;
  documents = documents.filter((doc) => doc._id !== "team-calvin-go");
  await pull({ source, root, fetcher });
  const photos = await readdir(path.join(root, "public/photos"));
  assert.equal(photos.length, site.team.length - 1);
  assert.ok(!photos.includes("departed.jpg") && !photos.includes("calvin-go.jpg"));
  const written = JSON.parse(await readFile(path.join(root, "src/content/site.json"), "utf8"));
  assert.equal(written.team.length, site.team.length - 1);
  assert.equal(requested[0].searchParams.get("perspective"), "published");
  assert.match(String(requested.at(-1)), /^https:\/\/cdn\.sanity\.io\/images\/test1234\/production\/.*w=800&h=1000/);
});
