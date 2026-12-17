import { Theme, ResolvedTheme, Palette, Archetype } from '../types';
import { getArchetype } from './archetypes';
import { fontFamily } from './fontRegistry';
import { contrastRatio, quietOn } from './contrast';

/** Alias kept for readability at call sites. */
export type FullTheme = ResolvedTheme;

/**
 * Merge a planner-authored Theme with its archetype defaults.
 *
 * `invert` swaps the field and block planes, flipping a slide to its negative
 * without touching any template code. It is per-slide: dropping one dark slide
 * into a light set is the cheapest art-direction signal in the system, and one
 * or two per carousel is the dose.
 *
 * `quiet` is the one token that does not survive the swap — it was picked to
 * sit softly on the original field and can vanish against the new one, so it is
 * re-derived from the ink that now applies.
 */
export const resolveTheme = (theme: Theme, slideInvert?: boolean): FullTheme => {
  const base = getArchetype(theme.archetype);
  const invert = slideInvert ?? Boolean(theme.invert);

  // a substituted typeface keeps the archetype's weights — the archetype chose
  // 800 for a reason, and a brand font at 400 would flatten the hierarchy
  const archetype: Archetype = theme.fonts
    ? {
        ...base,
        fonts: {
          display: { ...base.fonts.display, family: theme.fonts.display ?? base.fonts.display.family },
          body: { ...base.fonts.body, family: theme.fonts.body ?? base.fonts.body.family },
          utility: { ...base.fonts.utility, family: theme.fonts.utility ?? base.fonts.utility.family },
        },
      }
    : base;

  let palette: Palette = { ...archetype.palette, ...(theme.paletteOverrides ?? {}) };

  // a brand accent arrives as one hex and nothing else; its ink is derived so a
  // brand colour can never produce unreadable type on top of itself
  if (theme.brand?.accent) {
    palette = { ...palette, accent: theme.brand.accent, accentInk: inkForAccent(theme.brand.accent, palette) };
  }

  if (invert) {
    palette = {
      ...palette,
      field: palette.block,
      fieldInk: palette.blockInk,
      block: palette.field,
      blockInk: palette.fieldInk,
      quiet: quietOn(palette.blockInk, palette.block, palette.quiet, 3),
    };
  }

  return {
    name: theme.name,
    archetype,
    palette,
    motion: { personality: theme.motion.personality, tempo: theme.motion.tempo || 1 },
    invert,
    direction: theme.direction ?? 'ltr',
    wordmark: theme.brand?.wordmark,
  };
};

/**
 * Ink for a brand accent. Prefers the archetype's own inks so the substitution
 * stays inside the palette's world, and only falls back to near-black or
 * near-white when neither clears 4.5:1.
 */
const inkForAccent = (accent: string, palette: Palette): string => {
  const candidates = [palette.accentInk, palette.fieldInk, palette.blockInk, '#111111', '#FFFFFF'];
  let best = candidates[0];
  let bestRatio = 0;
  for (const c of candidates) {
    const ratio = contrastRatio(c, accent);
    if (ratio >= 4.5) return c;
    if (ratio > bestRatio) {
      best = c;
      bestRatio = ratio;
    }
  }
  return best;
};

/**
 * Emphasis colour for **marked** words on the current field.
 *
 * The archetype's `emphasis` is verified against its own field, but an inverted
 * slide has a different field under it — so this re-checks and falls back
 * rather than printing a tint nobody can read.
 */
export const emphasisColor = (t: FullTheme): string => {
  const bg = t.palette.field;
  for (const c of [t.archetype.emphasis, t.palette.accent, t.palette.fieldInk]) {
    if (contrastRatio(c, bg) >= 4.5) return c;
  }
  return t.palette.fieldInk;
};

export const displayFont = (t: FullTheme) => fontFamily(t.archetype.fonts.display.family);
export const bodyFont = (t: FullTheme) => fontFamily(t.archetype.fonts.body.family);
export const utilityFont = (t: FullTheme) => fontFamily(t.archetype.fonts.utility.family);

export const displayWeight = (t: FullTheme) => t.archetype.fonts.display.weight;
export const bodyWeight = (t: FullTheme) => t.archetype.fonts.body.weight;
export const utilityWeight = (t: FullTheme) => t.archetype.fonts.utility.weight;

export type SurfaceRole = 'field' | 'block' | 'accent';

/**
 * Which ink to use on a given surface role. Templates say what plane they are
 * painting on, and get the right ink — contrast is structural, not hand-tuned.
 */
export const inkOn = (t: FullTheme, surface: SurfaceRole): string => {
  const { palette } = t;
  if (surface === 'field') return palette.fieldInk;
  if (surface === 'block') return palette.blockInk;
  return palette.accentInk;
};

export const surfaceColor = (t: FullTheme, surface: SurfaceRole): string =>
  surface === 'field' ? t.palette.field : surface === 'block' ? t.palette.block : t.palette.accent;

/**
 * Accent used as TYPE rather than as a plane.
 *
 * Several archetypes have an accent that is gorgeous as a plane but illegible as
 * text on the field (ochre on paper is 2.4:1, apricot on bone 1.9:1). This
 * returns the accent when it clears the threshold for the given text size, and
 * otherwise falls back to the archetype's contrast-verified `emphasis` colour,
 * then to plain ink. Templates call this instead of reaching for palette.accent.
 */
export const accentText = (
  t: FullTheme,
  surface: SurfaceRole = 'field',
  kind: 'body' | 'display' = 'display'
): string => {
  const bg = surfaceColor(t, surface);
  const min = kind === 'body' ? 4.5 : 3;
  const candidates = [t.palette.accent, t.archetype.emphasis, inkOn(t, surface)];
  for (const c of candidates) {
    if (contrastRatio(c, bg) >= min) return c;
  }
  return inkOn(t, surface);
};
