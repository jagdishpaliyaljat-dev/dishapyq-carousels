/** WCAG relative-luminance contrast. Mirrored by scripts/validate-plan.mjs. */

const channel = (v: number) =>
  v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);

export const luminance = (hex: string): number => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const [r, g, b] = [1, 2, 3].map((i) => channel(parseInt(m[i], 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** AA: 4.5:1 for body copy, 3:1 for large display type (>=24px bold / 30px regular). */
export const meetsAA = (ratio: number, kind: 'body' | 'display' = 'body') =>
  kind === 'body' ? ratio >= 4.5 : ratio >= 3;

/** Pick whichever of two inks reads better on the given surface. */
export const inkFor = (surface: string, inkA: string, inkB: string): string =>
  contrastRatio(inkA, surface) >= contrastRatio(inkB, surface) ? inkA : inkB;

/** Blend two hex colours. `t` is how far from `a` toward `b`. Returns hex. */
export const mix = (a: string, b: string, t: number): string => {
  const parse = (hex: string) => {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) throw new Error(`Invalid hex color: ${hex}`);
    return [1, 2, 3].map((i) => parseInt(m[i], 16));
  };
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  const ch = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, '0');
  return `#${ch(ar, br)}${ch(ag, bg)}${ch(ab, bb)}`;
};

/**
 * A quiet ink that is guaranteed to clear `min` against the given background.
 * Walks back from a muted blend toward full ink until it does.
 */
export const quietOn = (ink: string, bg: string, preferred: string, min = 3): string => {
  if (contrastRatio(preferred, bg) >= min) return preferred;
  for (const t of [0.42, 0.32, 0.22, 0.12, 0]) {
    const c = mix(ink, bg, t);
    if (contrastRatio(c, bg) >= min) return c;
  }
  return ink;
};

/** hex + alpha -> rgba(), for textures and scrims. */
export const alpha = (hex: string, a: number): string => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const [r, g, b] = [1, 2, 3].map((i) => parseInt(m[i], 16));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
