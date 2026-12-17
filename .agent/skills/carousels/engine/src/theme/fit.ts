/**
 * Type fitting. The box wins: given a string and a box, pick the largest size
 * from the ladder that genuinely fits.
 *
 * Sizes are chosen from *measured* text — a canvas 2d context in the same
 * Chromium that renders the frame, using the same loaded webfont — so the line
 * count is what the layout engine will actually produce. Estimated advance
 * widths (the fallback below) were wrong enough on wide display faces to push
 * headlines out of their planes; measuring removed that whole class of bug.
 */

/** Fallback advance-width ratios, used only if no canvas is available. */
const WIDTH_FACTOR: Record<string, number> = {
  'Archivo Black': 0.66,
  'Abril Fatface': 0.54,
  Fredoka: 0.6,
  'Cormorant Garamond': 0.5,
  'Roboto Slab': 0.6,
  Syne: 0.68,
  'IBM Plex Sans': 0.55,
  'IBM Plex Mono': 0.6,
  Inter: 0.54,
  Lato: 0.52,
  'Space Grotesk': 0.56,
  'Space Mono': 0.6,
  Poppins: 0.56,
  'Noto Sans Devanagari': 0.56,
};

export interface FitBox {
  width: number;
  height: number;
  maxLines?: number;
}

export interface FitResult {
  fontSize: number;
  lines: number;
}

export interface FitSpec {
  family: string;
  weight: number;
  leading: number;
  /** Tracking as a fraction of the font size (e.g. -0.02). */
  tracking?: number;
  /**
   * Gap between words as a fraction of the font size. Set this when the caller
   * renders one inline-block per word with an explicit margin (Display does),
   * because then the layout gap is that margin, not a space glyph.
   */
  wordGap?: number;
}

/**
 * Fit to slightly less than the real box. CSS letter-spacing applies after every
 * character, inline-blocks round up, and word margins differ from space glyphs —
 * small effects that can add up to one extra line. The margin absorbs them.
 */
const SAFETY = 0.96;

let cachedCtx: CanvasRenderingContext2D | null | undefined;

const getCtx = (): CanvasRenderingContext2D | null => {
  if (cachedCtx !== undefined) return cachedCtx;
  try {
    cachedCtx = document.createElement('canvas').getContext('2d');
  } catch {
    cachedCtx = null;
  }
  return cachedCtx;
};

interface Wrapped {
  lines: number;
  widestWord: number;
}

/** Greedy wrap — the same rule the browser applies to normal white-space text. */
const wrap = (
  words: string[],
  widthOf: (word: string) => number,
  spaceWidth: number,
  boxWidth: number
): Wrapped => {
  let lines = 1;
  let used = 0;
  let widestWord = 0;

  for (const word of words) {
    const w = widthOf(word);
    widestWord = Math.max(widestWord, w);
    if (used === 0) used = w;
    else if (used + spaceWidth + w <= boxWidth) used += spaceWidth + w;
    else {
      lines++;
      used = w;
    }
  }
  return { lines, widestWord };
};

const measured = (
  text: string,
  spec: FitSpec,
  size: number,
  boxWidth: number
): Wrapped | null => {
  const ctx = getCtx();
  if (!ctx) return null;
  ctx.font = `${spec.weight} ${size}px "${spec.family}"`;
  const track = (spec.tracking ?? 0) * size;
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return { lines: 1, widestWord: 0 };
  // CSS letter-spacing lands after every character, including the last
  const widthOf = (w: string) => ctx.measureText(w).width + track * w.length;
  const gap =
    spec.wordGap !== undefined ? spec.wordGap * size : ctx.measureText(' ').width + track;
  return wrap(words, widthOf, gap, boxWidth);
};

const estimated = (text: string, spec: FitSpec, size: number, boxWidth: number): Wrapped => {
  const charW = size * ((WIDTH_FACTOR[spec.family] ?? 0.58) + (spec.tracking ?? 0));
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return { lines: 1, widestWord: 0 };
  const gap = spec.wordGap !== undefined ? spec.wordGap * size : charW * 0.42;
  return wrap(words, (w) => w.length * charW, gap, boxWidth);
};

export const fitText = (
  text: string,
  spec: FitSpec,
  box: FitBox,
  candidates: readonly number[]
): FitResult => {
  const usable = box.width * SAFETY;

  for (const size of candidates) {
    const w = measured(text, spec, size, usable) ?? estimated(text, spec, size, usable);
    if (w.widestWord > usable) continue; // a single word would overflow
    if (box.maxLines && w.lines > box.maxLines) continue;
    if (w.lines * size * spec.leading <= box.height) return { fontSize: size, lines: w.lines };
  }

  const size = candidates[candidates.length - 1];
  const w = measured(text, spec, size, usable) ?? estimated(text, spec, size, usable);
  return { fontSize: size, lines: w.lines };
};

/** Widest size at which a single unwrapped line fits the box width. */
export const fitLine = (
  text: string,
  spec: FitSpec,
  box: FitBox,
  candidates: readonly number[]
): FitResult => {
  for (const size of candidates) {
    const ctx = getCtx();
    let width: number;
    if (ctx) {
      ctx.font = `${spec.weight} ${size}px "${spec.family}"`;
      width =
        ctx.measureText(text).width + (spec.tracking ?? 0) * size * Math.max(0, text.length - 1);
    } else {
      width = text.length * size * ((WIDTH_FACTOR[spec.family] ?? 0.58) + (spec.tracking ?? 0));
    }
    if (width <= box.width * SAFETY && size * spec.leading <= box.height)
      return { fontSize: size, lines: 1 };
  }
  return { fontSize: candidates[candidates.length - 1], lines: 1 };
};

/** Descending size ladders per role of type. */
export const LADDER = {
  // statement slides carry one line and nothing else, so they start where the
  // numeral scale starts — this is the only place display type goes past 152
  statement: [232, 208, 188, 168, 152, 136, 120, 108, 96, 84],
  display: [152, 132, 120, 108, 96, 84, 76, 68, 60, 54, 48],
  displayCompact: [96, 84, 76, 68, 60, 54, 48, 42, 38],
  body: [40, 36, 33, 30, 27, 25, 23, 21],
  bodyCompact: [33, 30, 27, 25, 23, 21, 19],
  numeral: [300, 260, 224, 192, 168, 144, 120, 104, 88],
  numeralSmall: [124, 110, 98, 88, 78, 70, 62, 54, 46],
  cardTitle: [60, 54, 48, 42, 38, 34, 30, 27],
} as const;
