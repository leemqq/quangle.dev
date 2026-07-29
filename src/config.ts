/**
 * Single source of truth for site-wide metadata, navigation and off-site links.
 *
 * Every factual claim rendered by the site traces back to this file or to
 * `src/data/cv.ts`. Nothing here may be invented — see README, "Content rules".
 */

export const SITE = {
  /**
   * The live domain. Note this is not the repository name (`quangle.dev`) —
   * canonical URLs, the sitemap and the RSS feed all derive from here, so it
   * has to be the address the site is actually served from, over https.
   */
  url: 'https://leemqq.io.vn',
  title: 'Quang Le',
  tagline: 'Senior Python Developer / Full Stack Engineer',
  description:
    'Quang Le is a senior Python developer and full stack engineer working on backend systems, search relevance and LLM tooling.',
  locale: 'en',
  /** Relative to the site root; a real 1200x630 PNG lives in `public/`. */
  ogImage: '/og-image.png',
  ogImageAlt: 'Quang Le — Senior Python Developer / Full Stack Engineer',
} as const;

export const NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/', label: 'Home' },
  { href: '/blog', label: 'Blog' },
  { href: '/projects', label: 'Projects' },
  { href: '/cv', label: 'CV' },
];

export const CONTACT = {
  email: 'lmquang1009@gmail.com',
  linkedin: 'https://www.linkedin.com/in/leemqq',
  github: 'https://github.com/leemqq',
} as const;

export const ELSEWHERE: ReadonlyArray<{ href: string; label: string; handle: string }> = [
  { href: `mailto:${CONTACT.email}`, label: 'Email', handle: CONTACT.email },
  { href: CONTACT.github, label: 'GitHub', handle: '@leemqq' },
  { href: CONTACT.linkedin, label: 'LinkedIn', handle: 'in/leemqq' },
];
