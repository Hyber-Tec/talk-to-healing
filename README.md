# Talk To Heal Counseling Center: landing page

The marketing landing page for Talk To Heal Counseling Center, a psychotherapy group practice in Johns Creek, Georgia.
Built by HyberTec.

Live site: https://talktohealcounseling.com (GitHub Pages, with the domain registered at Wix)

## Stack

- Next.js 16 (App Router) with TypeScript in strict mode
- Tailwind CSS 4 with shadcn/ui components and icons from react-icons
- Motion for animation and Lenis for smooth scrolling
- 21st.dev community components, adapted to the brand (each file credits its source):
  Text Reveal, Infinite Slider, Progressive Blur, and Container Scroll Animation (parked, see below)

## Develop

```bash
npm install
npm run content:pull  # the journal and the latest edits; needed once before the first run
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm test           # the content pull, against a simulated editor
npm run format     # Prettier with the Tailwind class sorter
```

## Content

What the practice edits itself lives in `src/content/`: `site.json` (contact details, team, insurance plans, FAQ) and `profiles.json` (bios).
Once the editor is connected, change those facts there, not in the files: each deploy overwrites them with what is published.
Journal articles are pulled into `src/content/articles.json`, which git ignores because there can be hundreds.
Everything else, such as services, headlines, and crisis lines, is in `src/lib/site.ts` and the components.
Team portraits are in `public/photos/` (4:5, named after each person's slug, with a small copy for cards, a large one for dense screens, and a close-up of the face, all made by the content pull; add photos at least 1,200 px wide) and insurer logos in `public/insurance/`.
Languages and insurer logos the editor offers are listed in `src/content/options.ts`.

## Editing

`studio/` is the practice's editor, a [Sanity](https://www.sanity.io) Studio with its own `package.json`.
Publishing there starts the deploy workflow, which runs `npm run content:pull`, checks every edit against `src/content/schema.ts`, and rebuilds the site.
If an edit fails its checks, the deploy stops with a list of what to fix and the live site stays as it was.
Visitors' browsers contact Sanity only for the pictures in journal articles, which its image servers resize.

The editor is at https://talktoheal.sanity.studio.
Steps 1 to 5 below are done; they are kept for setting up a fresh project.

To connect it the first time:

1. In `studio/`, run `npm install` and `npx sanity login`, then create a project with a public dataset named `production`.
2. Put the project ID in `src/content/source.ts`.
   It is public by design, not a secret.
3. Run `npm run content:seed` at the root, then `npx sanity datasets import seed/content.ndjson production` in `studio/`.
   This fills the editor with what the site shows today.
4. Run `npm run content:pull` and check that `git diff` shows no change to the text.
5. Run `npm run deploy` in `studio/` to put the editor online, and invite the practice as an Editor.
6. In the Sanity project's settings, add a webhook for create, update, and delete:
   - URL: `https://api.github.com/repos/Hyber-Tec/talk-to-healing/actions/workflows/deploy-pages.yml/dispatches`, method `POST`
   - Projection: `{"ref": "main"}`
   - Header: `Authorization` set to `Bearer` and a fine-grained GitHub token limited to this repository with only "Actions: read and write"

The token lives only in Sanity's webhook settings.
It expires, so note the date: after that, edits publish in the editor but no longer reach the site.

### Moving articles from Wix

`node scripts/content/import-wix.mts <address>...` (or `--all`) converts articles to `studio/seed/articles.ndjson`.
Load them with `npx sanity datasets import seed/articles.ndjson production` in `studio/`; add `--replace` to load the same ones again, which overwrites edits made to them.
Delete the script once the move is done.

## Photography

The hero photo is by [Clay Banks on Unsplash](https://unsplash.com/photos/cozy-armchair-by-a-window-with-a-garden-view-CjmHORCoIfw) (Unsplash License: free for commercial use, no attribution required).
It is mirrored, cropped, and lightened for the page.
Team portraits are the practice's own.

## Pages

- `/`: the landing page.
- `/team`: every therapist, filterable by language, plus the office team.
- `/journal`, `/journal/2`, ...: every article, newest first.
- `/post/[slug]`: one article. The address matches the practice's previous Wix site, so old links and search results keep working.
- Addresses from the previous Wix site, such as `/book-online`, send visitors to the page that replaced them (`src/app/[...moved]`).
- `/team/[slug]`: one profile per person, built from the bios in `src/content/profiles.json`.

## Booking

Every "book a free consultation" button opens an in-site request dialog (`src/components/booking/`).
It collects preferences (therapist, preferred day and time of day, contact details); the practice confirms the time by calling back, as its current booking page does.
Requests go to `NEXT_PUBLIC_CONSULTATION_ENDPOINT`.
That endpoint must be a HIPAA-ready intake service that signs a business associate agreement.
Without one, the live site's booking buttons ask visitors to call or email instead, and a github.io preview shows the form but says plainly that nothing was sent.

## Parked work

`src/components/sections/progress-showcase.tsx` (a tablet showing a sample client progress report) is not rendered, because the practice has no client portal yet.
Render `<ProgressShowcase />` in `src/app/page.tsx` to bring it back.

## Builds

There are two build targets from one codebase.

| Target                        | Command                                                                | Output                                          |
| ----------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------- |
| Server (production hosting)   | `npm run build`                                                        | A Next.js app with on-demand image optimization |
| Static preview (GitHub Pages) | `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/talk-to-healing npm run build` | Plain files in `out/`                           |

On a github.io address the deploy also sets `NEXT_PUBLIC_PREVIEW=1`, which marks every page `noindex` so search engines never list a preview as a copy of the real site.
Files in `public/` are referenced through `asset()` from `src/lib/asset.ts`, so they resolve under any base path.

Every push to `main` deploys the site through `.github/workflows/deploy-pages.yml`.

## Accessibility and motion

Nothing fades in on load or on scroll, apart from the home page statement whose words darken as you scroll: text and pictures are there as soon as the page is, even without scripts.
The motion that remains respects the visitor's reduced-motion setting: the hero holds still, and the insurance marquee becomes a still list.
Colors are the logo's own ink and sand, checked for WCAG AA contrast on the cream background.
