import path from "node:path";
import { defineCliConfig } from "sanity/cli";

import { source } from "../src/content/source.ts";

export default defineCliConfig({
  api: { projectId: source.projectId, dataset: source.dataset },
  // https://talktoheal.sanity.studio, updated only by `npm run deploy` so a new Sanity release never surprises the practice.
  deployment: { appId: "aio83i94pzfiaoebbl3zuj1e", autoUpdates: false },
  // The editor shares its choices (languages, insurance logos) with the website's own code.
  vite: { server: { fs: { allow: [path.resolve(import.meta.dirname, "..")] } } },
});
