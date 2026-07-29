/**
 * Rasterises `scripts/og-image.html` to `public/og-image.png` at 1200x630.
 *
 * Run by hand (`npm run og:image`) after editing the HTML, never as part of
 * `npm run build` — the PNG is committed so that neither CI nor Vercel needs a
 * browser installed.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('./og-image.html', import.meta.url));
const OUTPUT = fileURLToPath(new URL('../public/og-image.png', import.meta.url));

/** Chrome's binary name varies by platform and distro. */
const CANDIDATES = [
  process.env.CHROME_PATH,
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

function resolveChrome() {
  for (const candidate of CANDIDATES) {
    if (candidate.includes('/')) {
      if (existsSync(candidate)) return candidate;
      continue;
    }
    try {
      execFileSync('which', [candidate], { stdio: 'ignore' });
      return candidate;
    } catch {
      // Not on PATH; try the next candidate.
    }
  }
  return null;
}

const chrome = resolveChrome();

if (!chrome) {
  console.error(
    'No Chrome or Chromium binary found. Install one, or set CHROME_PATH to its location.',
  );
  process.exit(1);
}

execFileSync(
  chrome,
  [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--window-size=1200,630',
    `--screenshot=${OUTPUT}`,
    `file://${SOURCE}`,
  ],
  { stdio: 'inherit' },
);

console.log(`Wrote ${OUTPUT}`);
