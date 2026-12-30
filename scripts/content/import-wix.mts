/**
 * Moves articles from the practice's previous Wix site into the editor's format.
 *   node scripts/content/import-wix.mts <article address>...   or   --all
 * Writes studio/seed/articles.ndjson for `sanity datasets import`. Pages are kept in studio/seed/wix/, so a run
 * that stops partway picks up where it left off. Delete this script once the move is done.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { parse, type HTMLElement, type Node } from "node-html-parser";

const target = path.resolve(import.meta.dirname, "../../studio/seed/articles.ndjson");
const sitemap = "https://www.talktohealcounseling.com/blog-posts-sitemap.xml";

const cache = path.resolve(import.meta.dirname, "../../studio/seed/wix");
let resumeAt = 0;
let lostPictures = 0;

/** One page, waiting as long as the live site asks when it says "too many requests". */
async function get(url: string) {
  for (let attempt = 0; ; attempt++) {
    await sleep(Math.max(0, resumeAt - Date.now()));
    const response = await fetch(url, { signal: AbortSignal.timeout(40_000) });
    if (response.ok) return response.text();
    if (response.status !== 429 || attempt === 8) throw new Error(`${response.status} for ${url}`);
    const seconds = Number(response.headers.get("retry-after")) || Math.min(60, 5 * 2 ** attempt);
    resumeAt = Math.max(resumeAt, Date.now() + seconds * 1000);
  }
}

async function getCached(url: string) {
  const file = path.join(cache, `${createHash("sha1").update(url).digest("hex")}.html`);
  try {
    return await readFile(file, "utf8");
  } catch {
    const html = await get(url);
    await writeFile(file, html);
    await sleep(600);
    return html;
  }
}

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type Block = Record<string, unknown> & { _type: string; _key: string };
const element = (node: Node) => (node.nodeType === 1 ? (node as HTMLElement) : undefined);
const tagOf = (node: Node) => element(node)?.rawTagName?.toLowerCase();

function convert(description: HTMLElement) {
  const blocks: Block[] = [];
  const key = () => `k${blocks.length}`;

  function textBlock(root: HTMLElement, style: string, list?: { listItem: string; level: number }) {
    const children: Span[] = [];
    const markDefs: { _key: string; _type: "link"; href: string }[] = [];
    const walk = (node: Node, marks: string[]) => {
      if (node.nodeType === 3) {
        const text = node.text.replace(/[\s\u00a0]+/g, " ");
        const last = children.at(-1);
        if (!text) return;
        if (last && last.marks.join() === marks.join()) last.text += text;
        else children.push({ _type: "span", _key: `s${children.length}`, text, marks });
        return;
      }
      const tag = tagOf(node);
      // Nested lists become their own blocks below.
      if (tag === "ul" || tag === "ol") return;
      let inner = marks;
      if (tag === "br") return walk({ nodeType: 3, text: " " } as Node, marks);
      // Headings are already bold.
      if (tag === "strong" && !style.startsWith("h")) inner = [...marks, "strong"];
      if (tag === "em") inner = [...marks, "em"];
      const href = tag === "a" ? element(node)?.getAttribute("href") : undefined;
      if (href && /^(https?|mailto|tel):/.test(href)) {
        const _key = `l${markDefs.length}`;
        markDefs.push({ _key, _type: "link", href });
        inner = [...marks, _key];
      }
      node.childNodes.forEach((child) => walk(child, [...new Set(inner)]));
    };
    root.childNodes.forEach((child) => walk(child, []));
    if (children.length > 0) {
      children[0].text = children[0].text.trimStart();
      children.at(-1)!.text = children.at(-1)!.text.trimEnd();
    }
    const kept = children.filter(({ text }) => text);
    if (!kept.some(({ text }) => text.trim())) return;
    blocks.push({ _type: "block", _key: key(), style, ...list, markDefs, children: kept });
  }

  function visit(node: Node, level: number) {
    const el = element(node);
    const tag = tagOf(node);
    if (!el || !tag) return;
    if (/^h[1-6]$/.test(tag)) return textBlock(el, Number(tag[1]) <= 2 ? "h2" : "h3");
    if (tag === "p") return textBlock(el, "normal");
    if (tag === "blockquote") return textBlock(el, "blockquote");
    if (tag === "ul" || tag === "ol") {
      const listItem = tag === "ul" ? "bullet" : "number";
      for (const item of el.childNodes.filter((child) => tagOf(child) === "li")) {
        textBlock(item as HTMLElement, "normal", { listItem, level });
        (item as HTMLElement).childNodes
          .filter((child) => ["ul", "ol"].includes(tagOf(child) ?? ""))
          .forEach((nested) => visit(nested, level + 1));
      }
      return;
    }
    if (tag === "img") {
      const src = el.getAttribute("src") ?? "";
      const media = src.match(/static\.wixstatic\.com\/media\/[^/?]+/);
      const alt = el.getAttribute("alt")?.trim();
      blocks.push({
        _type: "picture",
        _key: key(),
        // The original upload, not the size Wix cut for this page.
        _sanityAsset: `image@${media ? `https://${media[0]}` : src}`,
        alt: alt || "Illustration for this article",
      });
      return;
    }
    if (el.getAttribute("role") === "separator") return void blocks.push({ _type: "divider", _key: key(), line: true });
    el.childNodes.forEach((child) => visit(child, level));
  }
  visit(description, 1);
  while (blocks.at(-1)?._type === "divider") blocks.pop();
  return blocks;
}

/** Whether an address still serves a picture. Many old posts borrowed theirs from other sites, and some are gone. */
async function isAlive(url: string) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(40_000) });
    await response.body?.cancel();
    return response.ok && (response.headers.get("content-type") ?? "").startsWith("image/");
  } catch {
    return false;
  }
}

/** Whole sentences from the opening, up to about two lines. */
function summarize(blocks: Block[]) {
  const opening = blocks
    .filter((block) => block._type === "block" && block.style === "normal" && !block.listItem)
    .map((block) => (block.children as Span[]).map(({ text }) => text).join(""))
    .slice(0, 3)
    .join(" ");
  const sentences = opening.match(/[^.!?]+[.!?]+["”’)]*\s*/g) ?? [opening];
  let summary = "";
  for (const sentence of sentences) {
    if (summary && (summary + sentence).length > 220) break;
    summary += sentence;
  }
  return summary.trim().length <= 300 ? summary.trim() : `${summary.slice(0, 296).replace(/\s+\S*$/, "")}...`;
}

async function toDocument(url: string) {
  const page = parse(await getCached(url));
  const posting = page
    .querySelectorAll('script[type="application/ld+json"]')
    .map((script) => JSON.parse(script.text))
    .find((data) => data["@type"] === "BlogPosting");
  const description = page.querySelector('[data-hook="post-description"]');
  if (!posting || !description) throw new Error(`No article found at ${url}`);
  const slug = decodeURIComponent(new URL(url).pathname.split("/").at(-1)!);
  const blocks = convert(description);
  const alive = await Promise.all(
    blocks.map(({ _type, _sanityAsset }) => _type !== "picture" || isAlive(String(_sanityAsset).replace("image@", ""))),
  );
  const body = blocks.filter((_, index) => alive[index]);
  lostPictures += blocks.length - body.length;
  return {
    _id: `wix-${createHash("sha1").update(slug).digest("hex").slice(0, 16)}`,
    _type: "article",
    // Not the headline in the page's data, which Wix cuts at 110 characters.
    title: (page.querySelector("h1")?.text ?? posting.headline).replace(/\s+/g, " ").trim(),
    slug: { _type: "slug", current: slug },
    date: posting.datePublished.slice(0, 10),
    summary: summarize(body),
    author: { _type: "reference", _ref: "team-elly-jeong", _weak: true },
    body,
  };
}

await mkdir(cache, { recursive: true });
const args = process.argv.slice(2);
const urls = args.includes("--all")
  ? [...(await get(sitemap)).matchAll(/<loc>([^<]+\/post\/[^<]+)<\/loc>/g)].map((match) => match[1])
  : args;
const documents: object[] = [];
const failures: string[] = [];
const queue = [...urls];
// A few at a time, to go easy on the live site.
await Promise.all(
  Array.from({ length: 2 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      try {
        documents.push(await toDocument(url));
      } catch (error) {
        failures.push(String(error));
      }
    }
  }),
);
await writeFile(target, documents.map((document) => `${JSON.stringify(document)}\n`).join(""));
console.log(
  `Converted ${documents.length} of ${urls.length} articles, leaving out ${lostPictures} pictures that no longer load.`,
);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
