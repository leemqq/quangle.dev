/**
 * WCAG 2.x relative luminance and contrast ratio.
 *
 * Shared by the two contrast guards — `src/styles/palette.test.ts` for the
 * site's own custom properties, and `src/styles/code-contrast.test.ts` for the
 * syntax-highlighting colours Shiki emits — so the arithmetic exists once and is
 * checked once.
 */

/** Accepts `#rgb` or `#rrggbb`; Shiki themes use both. */
function channels(hex: string): [number, number, number] {
  const digits = hex.slice(1);
  const full = digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits;
  return [0, 2, 4].map((offset) => {
    const value = Number.parseInt(full.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
}

/** Relative luminance per WCAG 2.x. */
export function luminance(hex: string): number {
  const [r, g, b] = channels(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. Order of the arguments does not matter. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}
