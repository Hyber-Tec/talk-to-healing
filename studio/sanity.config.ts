import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { source } from "../src/content/source.ts";
import { article, pages, schemaTypes, teamMember } from "./schemas/index.ts";

const pageNames = new Set<string>(pages.map((page) => page.name));

export default defineConfig({
  name: "default",
  title: "Talk To Heal website",
  projectId: source.projectId,
  dataset: source.dataset,
  schema: {
    types: schemaTypes,
    // There is exactly one of each page, so "Create new" offers team members and articles only.
    templates: (templates) => templates.filter((template) => !pageNames.has(template.schemaType)),
  },
  document: {
    // The site cannot be built without its pages, so they can be edited but never removed or copied.
    actions: (actions, { schemaType }) =>
      pageNames.has(schemaType)
        ? actions.filter(({ action }) => action === "publish" || action === "discardChanges" || action === "restore")
        : actions,
  },
  // One person edits at a time here; scheduling and releases would only add buttons to explain.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  plugins: [
    structureTool({
      title: "Website",
      structure: (S, context) =>
        S.list()
          .title("Website")
          .items([
            orderableDocumentListDeskItem({ type: teamMember.name, title: "Team", icon: teamMember.icon, S, context }),
            S.documentTypeListItem(article.name)
              .title("Journal")
              .child(
                S.documentTypeList(article.name)
                  .title("Journal")
                  .defaultOrdering([{ field: "date", direction: "desc" }]),
              ),
            S.divider(),
            ...pages.map((page) =>
              S.listItem()
                .id(page.name)
                .title(page.title)
                .icon(page.icon)
                .child(S.document().schemaType(page.name).documentId(page.name).title(page.title)),
            ),
          ]),
    }),
  ],
});
