/** Brings the practice's published edits into src/content/ and public/photos/, ready for a build. */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { createImageUrlBuilder } from "@sanity/image-url";

import { source as configured } from "../../src/content/source.ts";
import { ContentError, contentQuery, faceSquare, toContent } from "./sanity.mts";

const repository = path.resolve(import.meta.dirname, "../..");

async function download(url: string | URL, fetcher: typeof fetch) {
  const response = await fetcher(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Sanity answered ${response.status} for ${new URL(url).pathname}`);
  return response;
}

/** Nothing is written until everything has arrived and passed its checks. */
export async function pull({ source = configured, root = repository, fetcher = fetch } = {}) {
  const { projectId, dataset, apiVersion } = source;
  const url = new URL(`https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`);
  url.searchParams.set("query", contentQuery);
  url.searchParams.set("perspective", "published");

  const { result } = await (await download(url, fetcher)).json();
  const { site, profiles, articles, photos } = toContent(result, { projectId, dataset });

  const images = createImageUrlBuilder({ projectId, dataset });
  const save = async (name: string, src: string) => ({
    name,
    bytes: new Uint8Array(await (await download(src, fetcher)).arrayBuffer()),
  });
  const files = await Promise.all(
    photos.flatMap(({ slug, photo }) => {
      // 4:5 at the size the site's portraits use, honoring the crop and focus point set in the editor.
      const portrait = images
        .image(photo as Parameters<typeof images.image>[0])
        .width(800)
        .height(1000)
        .format("jpg")
        .quality(88)
        .url();
      // Cards take the small one; a profile on a phone with a dense screen needs about 1,150 px across.
      const webp = (width: number) =>
        images
          .image(photo as Parameters<typeof images.image>[0])
          .width(width)
          .height(width * 1.25)
          .format("webp")
          .quality(82)
          .url();
      // A close-up for small round pictures, sharp on high-density screens.
      const { left, top, side } = faceSquare(photo);
      const face = images
        .image({ asset: photo.asset! })
        .rect(left, top, side, side)
        .width(192)
        .height(192)
        .format("jpg")
        .quality(90)
        .url();
      return [
        save(`${slug}.jpg`, portrait),
        save(`small/${slug}.webp`, webp(400)),
        save(`large/${slug}.webp`, webp(1200)),
        save(`faces/${slug}.jpg`, face),
      ];
    }),
  );

  const folder = path.join(root, "public/photos");
  const current = new Set(files.map((file) => file.name));
  await Promise.all(["faces", "small", "large"].map((name) => mkdir(path.join(folder, name), { recursive: true })));
  const departed = (await readdir(folder, { recursive: true })).filter(
    (name) => /\.(jpg|webp)$/.test(name) && !current.has(name),
  );
  await Promise.all([
    ...files.map((file) => writeFile(path.join(folder, file.name), file.bytes)),
    ...departed.map((name) => rm(path.join(folder, name))),
    writeFile(path.join(root, "src/content/site.json"), `${JSON.stringify(site, null, 2)}\n`),
    writeFile(path.join(root, "src/content/profiles.json"), `${JSON.stringify(profiles, null, 2)}\n`),
    writeFile(path.join(root, "src/content/articles.json"), JSON.stringify(articles)),
  ]);
  return { people: site.team.length, plans: site.plans.length, faqs: site.faqs.length, articles: articles.length };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!configured.projectId) {
    console.log("No Sanity project is connected yet (src/content/source.ts), so the committed content stays.");
  } else {
    try {
      const { people, plans, faqs, articles } = await pull();
      console.log(`Pulled ${people} people, ${plans} plans, ${faqs} questions, and ${articles} articles.`);
    } catch (error) {
      if (!(error instanceof ContentError)) throw error;
      console.error(`The published content has problems, so nothing was changed:\n${error.message}`);
      process.exitCode = 1;
    }
  }
}
