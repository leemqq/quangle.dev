# quangle.dev

Personal website and blog of Quang Le, software engineer.

Live at **https://leemqq.io.vn**. (`quangle.dev` is the repository name only — it
is not the domain the site is served from.)

Static [Astro](https://astro.build) site, hand-written CSS, no client-side
JavaScript, deployed on Vercel.

## Local development

Node 24 is pinned in `.nvmrc`. The site does **not** work on Node 16.

```sh
nvm use          # or: fnm use
npm ci
npm run dev      # http://localhost:4321
```

### Scripts

| Script                 | What it does                                                        |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run dev`          | Dev server. Draft posts are visible here and nowhere else.          |
| `npm run build`        | Production build to `dist/`.                                        |
| `npm run preview`      | Serve `dist/` locally — use this to check the real output.          |
| `npm run check`        | `astro check`: TypeScript in strict mode, across `.astro` too.      |
| `npm test`             | Vitest unit tests.                                                  |
| `npm run format`       | Rewrite files with Prettier.                                        |
| `npm run format:check` | Fail if anything is unformatted. This is what CI runs.              |
| `npm run verify`       | `format:check` + `check` + `build` + `test`. Run before pushing.    |
| `npm run og:image`     | Regenerate `public/og-image.png`. Only needed if you edit its HTML. |

## Adding a blog post

1. Create `src/content/blog/<slug>.md` (or `.mdx`). The filename becomes the
   URL: `src/content/blog/why-postgres.md` → `/blog/why-postgres`.
2. Write the frontmatter:

   ```yaml
   ---
   title: 'Why Postgres'
   description: 'One sentence. Used for the meta description, the blog index and RSS.'
   publishDate: 2026-08-14
   tags: ['postgres', 'performance']
   draft: true
   ---
   ```

3. Write the post below the frontmatter in Markdown.
4. `npm run dev` to preview it, `npm run verify` before you push.

Remove `draft: true` when it is ready to publish. There is nothing else to
update — the index, the RSS feed and the sitemap all derive from the collection.

### How the content schema works

`src/content.config.ts` defines the `blog` collection and validates every post's
frontmatter with Zod **at build time**. A missing description or a malformed date
fails the build rather than shipping quietly.

The schema itself lives in `src/lib/blog-schema.ts` — a plain module, so
`src/lib/blog-schema.test.ts` can assert against the same object the build uses
instead of a copy that could drift.

| Field         | Type             | Required | Notes                                                 |
| ------------- | ---------------- | -------- | ----------------------------------------------------- |
| `title`       | non-empty string | yes      | Rendered as the `<h1>` and used in `<title>`.         |
| `description` | non-empty string | yes      | Meta description, Open Graph description, blog index. |
| `publishDate` | date             | yes      | `YYYY-MM-DD`. Coerced to a `Date`.                    |
| `updatedDate` | date             | no       | Set when you materially revise a published post.      |
| `tags`        | string[]         | no       | Defaults to `[]`.                                     |
| `draft`       | boolean          | no       | Defaults to `false`. See below.                       |

**The schema is strict.** Any key not in that table fails the build with an error
naming it (`Unrecognized key: "drafts"`), rather than being silently ignored. That
is deliberate: a `draft` flag typed as `drafts` would otherwise publish the post.
To use a new key, declare it in `src/lib/blog-schema.ts` first.

**Drafts** are visible in `npm run dev` and excluded from every production
artefact — page, RSS feed and sitemap alike. That filtering lives in
`src/lib/posts.ts` (`selectPosts`), which is unit-tested; the RSS route never
includes drafts even in dev, because a feed reader that picks one up has no way
to un-see it.

## How deploys work

The Vercel project is already connected to this repository, so there is nothing
to set up:

- **Push to `main`** → production deploy to https://leemqq.io.vn.
- **Open a pull request** → Vercel builds a preview deployment and comments the
  URL on the PR.

No `vercel.json` is needed. Vercel auto-detects Astro, runs `npm run build` and
serves `dist/` from its CDN; because the output is fully static there is no
adapter, no serverless function and no runtime configuration. Node 24 comes from
`.nvmrc`.

## Design and content notes

- **Design.** One centred column giving about 736px of text measure — `--measure`
  is 49rem (784px) and `.wrap` subtracts a 1.5rem gutter from each side, since
  everything is `border-box`. 18px body text at a 1.7 line height,
  near-monochrome with a single accent colour used only for links. All of it is
  driven by custom properties in `src/styles/global.css` — palette, spacing scale
  and type scale. No CSS framework: at this size a framework costs more than the
  CSS it would replace.
- **Dark mode** is a `prefers-color-scheme` block that swaps eight custom
  properties. There is deliberately no toggle, so there is no state to persist
  and no flash of the wrong theme. `src/styles/palette.test.ts` parses the
  stylesheet and asserts WCAG AA for every colour pair the site renders, in both
  themes.
- **Code blocks** are highlighted at build time by Shiki, with one theme per
  colour scheme and no JavaScript. Each block keeps its theme's own background
  rather than the site's `--c-surface`, because the token colours are only AA
  against that background; `src/styles/code-contrast.test.ts` guards both that
  wiring and the colours in the built HTML.
- **No client-side JavaScript** ships at all. A page is one HTML request and one
  stylesheet.

### Content rules

Every factual claim on the site comes from Quang's résumé, and lives in
`src/config.ts` or `src/data/cv.ts` so there is a single place to audit. When
editing:

- Do not add employers, job titles, dates, metrics, side projects, talks or
  publications that are not on the résumé. Use a visible placeholder or a `TODO`
  comment instead.
- **His phone number must never appear in any page, data module or comment.**
  `src/lib/no-phone-number.test.ts` enforces this in two passes: over every
  authored file under `src/`, `public/` and `scripts/`, and over every rendered
  `.html` file in `dist/`. `scripts/` is in scope because `scripts/og-image.html`
  is rasterised into the published OG image, where a number would ship as pixels.
  The `dist/` pass is why `npm run verify` builds _before_ it tests.
  The one exemption is the résumé PDF described below, named explicitly in that
  test.
- `/projects` is professional work, attributed to the employer it was done for.
  Employer work is never presented as a personal project. The personal projects
  section is an explicit placeholder for the owner to fill in. The page's prose is
  written per employer, so it looks roles up by `organisation` — adding a role to
  `src/data/cv.ts` must never re-point one employer's heading at another's
  achievements.
- No photograph has been supplied, so the home page header is typographic by
  design and the Open Graph image is text-only. Do not generate or download a
  substitute.
- The CV page links to a PDF only if `public/quang-le-cv.pdf` actually exists,
  and reads its size off the file so the label cannot drift. Remove the file and
  the link disappears; there is no other step.

### The downloadable résumé PDF

`public/quang-le-cv.pdf` is Quang's résumé verbatim and **contains his phone
number**. Publishing it was the owner's decision, made with that consequence
explained and accepted. Two things follow:

- The number is in the PDF only. It is not in any HTML, and it must not be added
  to any.
- The PDF's contents must not be edited. To replace it, drop in a new file at the
  same path.

Deleting `public/quang-le-cv.pdf` is enough to un-publish it: the CV page's
download link disappears with it.
