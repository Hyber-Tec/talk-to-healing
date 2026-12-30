import path from "node:path";
import { defineCliConfig } from "sanity/cli";

import { source } from "../src/content/source.ts";

export default defineCliConfig({
  api: { projectId: source.projectId, dataset: source.dataset },
  // The editor shares its choices (languages, insurance logos) with the website's own code.
  vite: { server: { fs: { allow: [path.resolve(import.meta.dirname, "..")] } } },
});
