# CLAUDE.md: Talk To Heal landing page

Read `README.md` for the stack, builds, and where content lives, and `AGENTS.md` for the Next.js version notes.
The rules below are strict and apply to every developer and every AI session.

## Branches and pull requests

- `main` is reached only through a pull request with CI green.
- Merging to `main` deploys to the practice's real site, https://talktohealcounseling.com. Treat every merge as live.
- A session works on a branch, opens the pull request, and says so.
- It never pushes to `main` and never merges unless the owner asks for exactly that.

## Accounts

- Commit and push with your own personal GitHub account, never a shared or work account.
- If your global git identity is another account, set `user.name` and `user.email` in this repository's `.git/config`.
- Machine-specific setup goes in `CLAUDE.local.md` at the repository root; it is git-ignored.

## UI

- shadcn/ui components, with icons from react-icons only (swap any `lucide-react` import a shadcn component brings in).
  The one exception is `src/components/icons/heart-arrow.tsx`, drawn from the owner's sketch for the last of the first steps.
- Brand colors are the logo's own: ink `#294B52` and sand `#DBBC90`, on cream. They are defined once in `src/app/globals.css`.
- Never redraw, recolor, or retype the logo. Use the files in `public/brand/`.
- Every animation must respect reduced motion.
- Content never fades in on load or on scroll. People who scroll quickly saw empty space, and slow phones showed a blank screen.
  The one exception is the "Whatever you are carrying" statement, whose words darken as you scroll. The owner likes it: keep its look and movement.
- Decoration may move, as long as the words are there from the start: the sea on the service and closing cards, and the logo that draws itself behind the phone headline.
  The logo there is the real file, uncovered along a traced path (`src/components/brand/logo-pen.ts`). Do not replace it with a redrawn one.
- Keep the home page tight: about 11 laptop screens, 130 to 160 px between sections on a laptop, and never more than about 2 laptop screens without a real photo.

## Every screen size, pixel perfect

- Before opening a pull request that changes how anything looks, check it in a real browser at 320, 375, 430, 768, 1024, 1280, and 1920 px wide.
  Look at the screenshots yourself; a passing build says nothing about layout.
- Check every kind of page the change touches (home, team, a therapist, journal, an article), plus the menu and the booking popup.
- Nothing runs off the screen, gets cut off, overlaps, or scrolls sideways. No word or email address splits in the middle.
- Things in a row line up with each other, even when one has longer text than the rest. Fix the layout, not the one item.
- Pictures are sharp at the size they are shown, including on high-density screens. No picture is missing, stretched, or blank.
- Try real content at its longest and shortest: a long name, a three-line description, four languages, Korean text.
- If something nearby looks off, fix it too, even if the change did not cause it.

## Content and honesty

- Every fact comes from the practice and lives in `src/content/` (what the practice edits) or `src/lib/site.ts` (the rest).
- Crisis guidance stays in code, never in the editor.
- Make changes to the team, contact details, insurance, FAQ, and articles in the editor (https://talktoheal.sanity.studio), then run `npm run content:pull`.
  Edits made only in `src/content/` are overwritten by the next deploy.
- Never name a team member in a component. Read them from the team list, so nobody who has left stays on the site.
- The practice suggests the therapist; clients do not choose one. Never write copy or buttons that say otherwise.
- Do not show prices or fees. The practice does not want them on the site.
- Do not offer online booking until requests reach the practice. Until then, buttons ask people to call or email.
- Never invent testimonials, ratings, outcomes, or credentials. Counseling ethics codes restrict soliciting client testimonials.
- Sample data (like the parked portal report) must be labeled as illustrative on screen.
- The booking flow records preferences only. Never show invented availability, and never tell a visitor a request was sent when it was not.
- Keep the crisis lines (988, 911, Georgia Crisis & Access Line) in the footer.

## Secrets and privacy

- Never commit API keys, tokens, passwords, or `.env` files.
- This repository is public. Never commit client-internal details (schedules, money, client information). Public facts from the practice's own website are fine.

## Commits

- Commits carry no attribution trailers: no `Co-authored-by` line, no session line, and no "generated with" footer, in commit messages or pull request bodies.
- Conventional Commits v1.0.0: `<type>[(scope)][!]: <imperative description>`, then a body and footers.
  Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`, `style`.
- One commit per meaningful, self-contained piece of work. Never commit per file or per review round.
