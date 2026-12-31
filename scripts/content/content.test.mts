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
import {
  ContentError,
  contentQuery,
  faceSquare,
  slugify,
  toContent,
  toDocuments,
  type QueryResult,
} from "./sanity.mts";

const site = siteContentSchema.parse(siteJson);
const profiles = profilesSchema.parse(profilesJson);
const source = { projectId: "test1234", dataset: "production", apiVersion: "2026-12-01" };
type Doc = Record<string, unknown> & { _id: string };

/** The seeded documents as Sanity stores them: uploaded photos become asset references. */
function dataset() {
  const documents = toDocuments(site, profiles, (slug) => `file:///${slug}.jpg`) as unknown as Doc[];
  const stored = documents.map((doc, index) =>
    doc._type === "teamMember"
      ? { ...doc, photo: { _type: "image", asset: { _ref: `image-${String(index).padStart(40, "a")}-800x1000-jpg` } } }
      : doc,
  );
  return [...stored, article("newer", "2026-12-02"), article("older", "2026-11-01")];
}
const image = { asset: { _ref: `image-${"b".repeat(40)}-1600x900-png` }, alt: "Two chairs" };
const line = (text: string, key: string) => ({ _type: "block", _key: key, children: [{ _type: "span", text }] });
function article(id: string, date: string): Doc {
  return {
    _id: id,
    _type: "article",
    title: `A ${id} article`,
    date,
    summary: "Short.",
    author: { _ref: "team-elly-jeong" },
    cover: image,
    body: [
      line("word ".repeat(660), "a"),
      line(" ", "b"),
      { _type: "picture", _key: "c", ...image },
      { _type: "picture", _key: "e", alt: "Not uploaded" },
    ],
  };
}
const member = (documents: Doc[], slug: string) => documents.find((doc) => doc._id === `team-${slug}`)!;
const page = (documents: Doc[], id: string) => documents.find((doc) => doc._id === id)!;
const query = async (documents: Doc[]) =>
  (await (await evaluate(parse(contentQuery), { dataset: documents })).get()) as QueryResult;
const problems = async (documents: Doc[]) => {
  const result = await query(documents);
  try {
    toContent(result, source);
  } catch (error) {
    assert.ok(error instanceof ContentError, String(error));
    return error.message;
  }
  return assert.fail("the content was accepted");
};

test("the seeded editor gives back exactly the content on the site", async () => {
  const content = toContent(await query(dataset().reverse()), source);
  assert.deepEqual(content.site, site);
  assert.deepEqual(content.profiles, profiles);
});

test("drafts stay off the site, and cleared fields count as absent", async () => {
  const documents = dataset();
  Object.assign(member(documents, "elly-jeong"), { credentials: "", focus: null, certifications: [] });
  documents.push({ ...member(documents, "jasmin-mata"), _id: "drafts.team-jasmin-mata", name: "Unfinished" });
  const content = toContent(await query(documents), source);
  assert.equal(content.site.team.length, site.team.length);
  assert.ok(!content.site.team.some(({ name }) => name === "Unfinished"));
  const elly = content.site.team.find(({ slug }) => slug === "elly-jeong")!;
  assert.ok(!("credentials" in elly) && !("focus" in elly));
});

test("a new person needs no web address, and paragraphs survive stray blank lines", async () => {
  const documents = dataset();
  documents.push({
    ...member(documents, "jasmin-mata"),
    _id: "new",
    orderRank: "0|zzzzzz:",
    name: "Renée O'Neil",
    slug: undefined,
    bio: "One.\n\n\n  Two.  \n",
  });
  const content = toContent(await query(documents), source);
  assert.equal(content.site.team.at(-1)?.slug, "renee-oneil");
  assert.deepEqual(content.profiles["renee-oneil"].bio, ["One.", "Two."]);
  assert.equal(slugify("Aria  Minjee Son "), "aria-minjee-son");
});

test("bad content is refused, naming every problem", async () => {
  const documents = dataset();
  Object.assign(page(documents, "contactInfo"), { phone: "call us" });
  Object.assign(member(documents, "jasmin-mata"), { photo: undefined, bio: " " });
  (page(documents, "faq").questions as { answer: string }[])[1].answer = "We take {plan cuont} plans.";
  const message = await problems(documents);
  for (const expected of ["phone", '"Jasmin Mata": needs a photo', "jasmin-mata > bio", '"Do you take my insurance?"'])
    assert.ok(message.includes(expected), `${expected} missing from:\n${message}`);
});

test("articles come newest first, with spacing dropped, reading time counted, and crops applied", async () => {
  const documents = dataset();
  page(documents, "older").cover = { ...image, crop: { left: 0.25, right: 0.25, top: 0, bottom: 0 } };
  (page(documents, "older").body as object[]).push({ _type: "divider", _key: "d", line: true });
  documents.push({ ...page(documents, "older"), _id: "drafts.unfinished" });
  const { articles } = toContent(await query(documents), source);
  assert.deepEqual(
    articles.map(({ slug }) => slug),
    ["a-newer-article", "a-older-article"],
  );
  const [newer, older] = articles;
  assert.equal(newer.minutes, 3);
  assert.deepEqual(newer.author, { name: "Elly Jeong", slug: "elly-jeong" });
  assert.deepEqual(
    newer.body.map(({ _type }) => _type),
    ["block", "picture"],
  );
  assert.deepEqual(older.body.at(-1), { _type: "divider", _key: "d" });
  assert.equal(older.cover?.width, 800);
  assert.match(older.cover!.src, /rect=400,0,800,900/);
});

test("an article in another language keeps its own letters, and its words are counted", async () => {
  const documents = dataset();
  Object.assign(page(documents, "newer"), {
    title: "마음의 첫걸음: 왜?",
    body: [line("오늘은 모국어 상담에 대해 이야기합니다. As we say, hello. ".repeat(60), "a")],
  });
  Object.assign(page(documents, "older"), {
    title: "用母语交谈",
    body: [line("用您的母语交谈非常重要。".repeat(120), "a")],
  });
  const { articles } = toContent(await query(documents), source);
  assert.deepEqual(
    articles.map(({ slug, lang }) => [slug, lang]),
    [
      ["마음의-첫걸음-왜", "ko"],
      ["用母语交谈", "zh"],
    ],
  );
  assert.ok(articles[1].minutes > 1, "a Chinese article is more than one word long");
});

test("an article without text, or a picture nobody described, is refused by title", async () => {
  const documents = dataset();
  page(documents, "newer").body = [line("  ", "a")];
  page(documents, "older").cover = { asset: image.asset };
  const message = await problems(documents);
  assert.match(message, /"A newer article" > body: has no text yet/);
  assert.match(message, /"A older article" > cover > alt/);
});

test("a small round picture is cut around the face, and never outside the photo", () => {
  const asset = { _ref: `image-${"c".repeat(40)}-900x1200-jpg` };
  const near = faceSquare({ asset, hotspot: { x: 0.5, y: 0.5, width: 0.3, height: 0.225 } });
  assert.deepEqual(near, { left: 214, top: 345, side: 473 });
  const corner = faceSquare({ asset, hotspot: { x: 0.95, y: 0.02, width: 0.3, height: 0.2 } });
  assert.deepEqual([corner.left + corner.side, corner.top], [900, 0]);
  assert.ok(faceSquare({ asset, hotspot: { x: 0.5, y: 0.5, width: 1, height: 1 } }).side <= 900);
});

test("two people cannot share a web address, and a missing page is reported", async () => {
  const documents = dataset();
  documents.push({ ...member(documents, "jasmin-mata"), _id: "twin" });
  assert.match(await problems(documents), /same web address/);
  assert.match(await problems(dataset().filter((doc) => doc._id !== "insurance")), /plans/);
});

test("pulling writes content and photos, removes departed people's photos, and changes nothing on failure", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "content-"));
  t.after(() => rm(root, { recursive: true }));
  await mkdir(path.join(root, "public/photos"), { recursive: true });
  await mkdir(path.join(root, "src/content"), { recursive: true });
  await writeFile(path.join(root, "public/photos/departed.jpg"), "old");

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
  documents = documents.filter((doc) => doc._id !== "team-jasmin-mata");
  await pull({ source, root, fetcher });
  const photos = (await readdir(path.join(root, "public/photos"))).filter((name) => name.endsWith(".jpg"));
  assert.equal(photos.length, site.team.length - 1);
  assert.deepEqual((await readdir(path.join(root, "public/photos/faces"))).sort(), photos.sort());
  for (const size of ["small", "large"])
    assert.equal((await readdir(path.join(root, "public/photos", size))).length, photos.length);
  assert.ok(!photos.includes("departed.jpg") && !photos.includes("jasmin-mata.jpg"));
  const written = JSON.parse(await readFile(path.join(root, "src/content/site.json"), "utf8"));
  assert.equal(written.team.length, site.team.length - 1);
  assert.equal(requested[0].searchParams.get("perspective"), "published");
  const pictures = requested.filter(({ hostname }) => hostname === "cdn.sanity.io").map(String);
  assert.ok(pictures.some((url) => /\/images\/test1234\/production\/.*w=800&h=1000/.test(url)));
  assert.ok(pictures.some((url) => /rect=.*w=192&h=192/.test(url)));
});
