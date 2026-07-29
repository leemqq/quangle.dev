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

- **`npm run verify` builds before it tests, deliberately.** Two test files read
  `dist/`: the phone-number guard scans rendered HTML, and
  `src/lib/cv-pdf-link.test.ts` asserts against the built CV page. They
  `skipIf` when `dist/` is absent, so reordering the script silently weakens
  both.
- **In `.astro` frontmatter, resolve filesystem paths from `process.cwd()`, not
  `import.meta.url`.** Pages are bundled before they run, so during
  `astro build` `import.meta.url` points into a generated chunk. Getting this
  wrong fails silently — the page just renders without whatever was conditional
  on the file. `src/pages/cv.astro` is the worked example.
- **Everything under `src/pages/` is a route**, including a `*.test.ts` file.
  Unit tests belong in `src/lib/`.
- **`z` re-exported from `astro:content` is deprecated in Astro 7.** Import from
  `zod` directly, as `src/content.config.ts` does.

## Verifying visual changes

Layout and contrast claims need `chrome-devtools-axi` against `npm run preview`,
not raw `google-chrome --headless --window-size`: the latter does not apply a
mobile viewport, so narrow screenshots come back clipped and look like overflow
bugs that are not real. Use `chrome-devtools-axi emulate --viewport
"375x820x2,mobile" --color-scheme dark` and friends.

`src/styles/palette.test.ts` parses `global.css` and asserts WCAG AA for both
themes, so a palette edit is checked by `npm test`.

## Maintaining this file

Keep this file for knowledge useful to almost every future agent session in this project.
Do not repeat what the codebase already shows; point to the authoritative file or command instead.
Prefer rewriting or pruning existing entries over appending new ones.
When updating this file, preserve this bar for all agents and keep entries concise.
