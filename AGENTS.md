# Project agent memory

This file is the project's committed home for project-intrinsic agent knowledge: build, test, release, architecture, and sharp-edge notes that should travel with the code.

Static Astro site. `README.md` is the authoritative guide for local development,
adding a blog post, the content schema and how deploys work — read it first.

## Non-obvious constraints

- **The domain is `leemqq.io.vn`, not `quangle.dev`.** `quangle.dev` is only the
  repository name. `SITE.url` in `src/config.ts` drives canonical tags, Open
  Graph, the sitemap and the RSS feed.
- **Factual content is constrained to Quang's résumé.** It lives in
  `src/config.ts` and `src/data/cv.ts`. Inventing employers, dates, metrics or
  side projects is out of bounds; use a visible placeholder or a `TODO`. See
  README, "Content rules".
- **His phone number must not appear in any markup.** The résumé PDF at
  `public/quang-le-cv.pdf` is a deliberate, owner-approved exception and is the
  only entry on the exemption list in `src/lib/no-phone-number.test.ts`. Do not
  edit that PDF's contents.

## Sharp edges

- **`npm run verify` builds before it tests, deliberately.** Three test files
  read `dist/`: the phone-number guard scans rendered HTML,
  `src/lib/cv-pdf-link.test.ts` asserts against the built CV page, and
  `src/styles/code-contrast.test.ts` sweeps the rendered code blocks. They
  `skipIf` when `dist/` is absent, so reordering the script silently weakens all
  three.
- **In `.astro` frontmatter, resolve filesystem paths from `process.cwd()`, not
  `import.meta.url`.** Pages are bundled before they run, so during
  `astro build` `import.meta.url` points into a generated chunk. Getting this
  wrong fails silently — the page just renders without whatever was conditional
  on the file. `src/pages/cv.astro` is the worked example.
- **Everything under `src/pages/` is a route**, including a `*.test.ts` file.
  Unit tests belong in `src/lib/`.
- **`z` re-exported from `astro:content` is deprecated in Astro 7.** Import from
  `zod` directly, as `src/lib/blog-schema.ts` does.
- **Blog frontmatter is validated by a `strictObject`.** An undeclared key fails
  the build naming it, so a `draft` flag typed as `drafts` cannot publish the
  post. The schema is in `src/lib/blog-schema.ts` rather than inline in
  `src/content.config.ts` so `src/lib/blog-schema.test.ts` exercises the object
  the build actually uses. Declare a new key there before using it.
- **Code blocks keep their Shiki theme's own background, not `--c-surface`.**
  Token colours are only AA against the background the theme was tuned for, and
  only the `github-*-default` pair clears AA for every syntax token. The
  background is read on the token spans too, because `ansi` blocks give tokens
  their own. All of it is guarded by `src/styles/code-contrast.test.ts`.
- **`--measure` is the column _box_, not the text measure.** `.wrap` is
  `border-box` and subtracts a `--gutter` from each side, so 49rem of
  `--measure` renders as 736px of text.

## Verifying visual changes

Layout and contrast claims need `chrome-devtools-axi` against `npm run preview`,
not raw `google-chrome --headless --window-size`: the latter does not apply a
mobile viewport, so narrow screenshots come back clipped and look like overflow
bugs that are not real. Use `chrome-devtools-axi emulate --viewport
"375x820x2,mobile" --color-scheme dark` and friends.

`src/styles/palette.test.ts` parses `global.css` and asserts WCAG AA for both
themes, so a palette edit is checked by `npm test`. Syntax-highlighting colours
are Shiki's rather than the site's, so they have their own guard in
`src/styles/code-contrast.test.ts`; both share the WCAG arithmetic in
`src/lib/contrast.ts`.

## Maintaining this file

Keep this file for knowledge useful to almost every future agent session in this project.
Do not repeat what the codebase already shows; point to the authoritative file or command instead.
Prefer rewriting or pruning existing entries over appending new ones.
When updating this file, preserve this bar for all agents and keep entries concise.
