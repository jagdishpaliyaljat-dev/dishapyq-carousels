/**
 * Layout resolver — the thing that makes `archetype.cut` real.
 *
 * Before this file, every archetype changed colour, type and motif but the
 * composition was identical: a `CUT = 9.6` literal sat inside HookTemplate and
 * every hook ever generated had the same skeleton. `cut` and `cutRatio` were
 * declared in types.ts and read by nothing.
 *
 * Now each role asks this module for its geometry. The Cut axis collapses into
 * four layout FAMILIES — designing four well beats designing twenty-five badly:
 *
 *   horizontal -> 'edge-h'   plane along the bottom edge, type stacked above it
 *   vertical   -> 'edge-v'   full-height spine down one side, type in the rest
 *   diagonal   -> 'angle'    plane with a raked top edge; the rake IS the cut
 *   arc        -> 'curve'    dome rising from the bottom
 *   aperture   -> 'curve'    circle, revealed by iris rather than wipe
 *
 * `cutRatio` decides how much of the canvas the dominant plane takes, so two
 * archetypes in the same family still land in different places.
 *
 * Geometry is in grid units (12 x 16). Values outside 0..12 / 0..16 are
 * deliberate: planes are supposed to bleed.
 */

import React from 'react';
import { CutAxis, Surface } from '../types';
import { Dir } from './motion';
import { GRID, ux, uy } from './scale';

export interface Rect {
  c: number;
  r: number;
  cs: number;
  rs: number;
}

/**
 * A region that touches a canvas edge has to hold the margin itself, otherwise
 * type runs into the bleed. Templates place the Region on the raw grid and pad
 * with this, so the grid maths stays readable.
 */
export const edgePad = (rect: Rect): React.CSSProperties => ({
  // logical, not physical: on an RTL slide the grid is mirrored, so the region
  // that started at column 0 now touches the right edge and needs the margin there
  paddingInlineStart: rect.c <= 0 ? GRID.margin : 0,
  paddingInlineEnd: rect.c + rect.cs >= GRID.cols ? GRID.margin : 0,
});

/** The measure available inside a region once its edge margins are taken. */
export const fitBox = (rect: Rect, maxLines: number, inset = 0) => ({
  width:
    ux(rect.cs) -
    (rect.c <= 0 ? GRID.margin : 0) -
    (rect.c + rect.cs >= GRID.cols ? GRID.margin : 0) -
    inset * 2,
  height: uy(rect.rs) - inset * 2,
  maxLines,
});

export type Zone = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type Family = 'edge-h' | 'edge-v' | 'angle' | 'curve';

export const familyOf = (cut: CutAxis): Family =>
  cut === 'vertical'
    ? 'edge-v'
    : cut === 'diagonal'
    ? 'angle'
    : cut === 'arc' || cut === 'aperture'
    ? 'curve'
    : 'edge-h';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Matches the 21% in the diagonal clip path below. Keep the two in step. */
const DIAGONAL_DROP = 0.21;

/** Shaping for the dominant plane. Rect families return nothing. */
export const planeShape = (cut: CutAxis): React.CSSProperties | undefined => {
  if (cut === 'diagonal') return { clipPath: 'polygon(0 21%, 100% 0, 100% 100%, 0 100%)' };
  if (cut === 'arc') return { borderRadius: '50% 50% 0 0 / 26% 26% 0 0' };
  if (cut === 'aperture') return { borderRadius: '50%' };
  return undefined;
};

/** Aperture planes iris open; everything else wipes along its own edge. */
export const revealOf = (cut: CutAxis): 'wipe' | 'iris' => (cut === 'aperture' ? 'iris' : 'wipe');

/* ── hook ───────────────────────────────────────────────────────────── */

export interface HookLayout {
  plane: Rect;
  from: Dir;
  planeStyle?: React.CSSProperties;
  reveal: 'wipe' | 'iris';
  eyebrow: Rect;
  /** Vertical spines set the eyebrow on its side, running up the plane. */
  eyebrowRotated: boolean;
  eyebrowSurface: Surface;
  head: Rect;
  headAlign: 'left' | 'center';
  headAnchor: 'flex-start' | 'flex-end' | 'center';
  headLines: number;
  kicker: Rect;
  kickerAlign: 'left' | 'center';
  kickerSurface: Surface;
  /** The Cut restated as a drawn rule. Omitted where the plane edge is enough. */
  rule?: { c: number; r: number; axis: 'x' | 'y'; len: number };
  motif: Zone;
  chrome: Surface;
  chromeTicks?: Surface;
}

export const hookLayout = (cut: CutAxis, ratio: number): HookLayout => {
  switch (familyOf(cut)) {
    /**
     * Plane owns the bottom band and runs off three edges; the headline hangs
     * off the cut, bottom-aligned against a short heavy rule.
     */
    case 'edge-h': {
      const band = clamp(ratio * 16, 4.8, 7.2);
      const CUT = 16 - band;
      return {
        plane: { c: -1, r: CUT, cs: 14, rs: band + 1 },
        from: 'left',
        reveal: 'wipe',
        eyebrow: { c: 0, r: 1.15, cs: 9, rs: 0.8 },
        eyebrowRotated: false,
        eyebrowSurface: 'field',
        head: { c: 0, r: 2.15, cs: 9.9, rs: CUT - 2.8 },
        headAlign: 'left',
        headAnchor: 'flex-end',
        headLines: 4,
        kicker: { c: 0, r: CUT + 0.75, cs: 11.4, rs: 2.4 },
        kickerAlign: 'left',
        kickerSurface: 'accent',
        rule: { c: 0, r: CUT - 0.5, axis: 'x', len: 5.4 },
        motif: 'top-right',
        chrome: 'accent',
      };
    }

    /**
     * A full-height spine down the left edge with the eyebrow running up it.
     * The headline keeps a wide measure — an early version put the headline
     * inside the narrow column and one long word crushed it to 48px.
     */
    case 'edge-v': {
      const spine = clamp(12 * (1 - ratio) * 0.82, 2.6, 3.8);
      return {
        plane: { c: -1, r: -1, cs: spine + 1, rs: 18 },
        from: 'left',
        reveal: 'wipe',
        eyebrow: { c: 0, r: 9.4, cs: spine, rs: 4 },
        eyebrowRotated: true,
        eyebrowSurface: 'accent',
        head: { c: spine + 0.4, r: 1.9, cs: 12 - spine - 0.4, rs: 8.2 },
        headAlign: 'left',
        headAnchor: 'flex-end',
        headLines: 5,
        kicker: { c: spine + 0.4, r: 10.7, cs: 12 - spine - 1.2, rs: 2.6 },
        kickerAlign: 'left',
        kickerSurface: 'field',
        rule: { c: spine + 0.25, r: 1.9, axis: 'y', len: 3.2 },
        motif: 'bottom-right',
        chrome: 'accent',
        chromeTicks: 'field',
      };
    }

    /**
     * Raked plane. No drawn rule — a second straight line would fight the
     * diagonal, which is already the loudest edge on the canvas.
     */
    case 'angle': {
      const top = clamp(16 - ratio * 16, 5.8, 7.4);
      return {
        plane: { c: -1, r: top, cs: 14, rs: 17 - top },
        from: 'left',
        planeStyle: planeShape('diagonal'),
        reveal: 'wipe',
        eyebrow: { c: 0, r: 0.95, cs: 9, rs: 0.8 },
        eyebrowRotated: false,
        eyebrowSurface: 'field',
        head: { c: 0, r: 1.95, cs: 10.2, rs: top - 0.35 },
        headAlign: 'left',
        headAnchor: 'flex-end',
        headLines: 4,
        kicker: { c: 0, r: top + 3.1, cs: 10.6, rs: 2.4 },
        kickerAlign: 'left',
        kickerSurface: 'accent',
        motif: 'top-right',
        chrome: 'accent',
      };
    }

    /**
     * Dome or circle. Symmetric shapes want symmetric type, so this is the one
     * hook that centres — earned by the shape, not by default.
     */
    default: {
      const circle = cut === 'aperture';
      if (circle) {
        // width and height must match in px for a true circle: cs*90 = rs*84.375
        const cs = 8.6;
        const rs = cs * (90 / 84.375);
        const r = clamp(16 - rs * ratio * 1.5, 7.4, 8.6);
        return {
          plane: { c: (12 - cs) / 2, r, cs, rs },
          from: 'up',
          planeStyle: planeShape('aperture'),
          reveal: 'iris',
          eyebrow: { c: 0, r: 1.0, cs: 12, rs: 0.8 },
          eyebrowRotated: false,
          eyebrowSurface: 'field',
          head: { c: 0.6, r: 1.95, cs: 10.8, rs: r - 2.35 },
          headAlign: 'center',
          headAnchor: 'flex-end',
          headLines: 4,
          kicker: { c: 3.2, r: r + 1.35, cs: 5.6, rs: 2.4 },
          kickerAlign: 'center',
          kickerSurface: 'accent',
          motif: 'top-right',
          chrome: 'field',
        };
      }
      const band = clamp(ratio * 16 + 1.4, 7.6, 9.2);
      const top = 16 - band;
      return {
        plane: { c: -0.6, r: top, cs: 13.2, rs: band + 1 },
        from: 'up',
        planeStyle: planeShape('arc'),
        reveal: 'wipe',
        eyebrow: { c: 0, r: 1.0, cs: 12, rs: 0.8 },
        eyebrowRotated: false,
        eyebrowSurface: 'field',
        head: { c: 0.5, r: 1.95, cs: 11, rs: top - 2.3 },
        headAlign: 'center',
        headAnchor: 'flex-end',
        headLines: 4,
        kicker: { c: 2.4, r: top + 1.9, cs: 7.2, rs: 2.4 },
        kickerAlign: 'center',
        kickerSurface: 'accent',
        motif: 'top-right',
        chrome: 'accent',
      };
    }
  }
};

/**
 * Statement mode for the two poster roles. Dropping the secondary copy is not
 * enough on its own — the type box has to grow into the space, or the fitter
 * just picks the same size it picked before. The plane retreats to a slab (or,
 * for a circle, sinks until only its crown shows) and the headline takes the
 * canvas.
 */
export const asStatement = <T extends { plane: Rect; head: Rect; chrome: Surface }>(
  L: T,
  cut: CutAxis
): T => {
  const fam = familyOf(cut);
  if (fam === 'edge-v') {
    return { ...L, head: { ...L.head, r: 2.0, rs: 11.2 } };
  }
  if (fam === 'curve') {
    const r = cut === 'aperture' ? 12.4 : 12.9;
    return {
      ...L,
      plane: { ...L.plane, r, rs: cut === 'aperture' ? L.plane.rs : 16 - r + 1 },
      head: { ...L.head, r: 2.0, rs: r - 2.5 },
    };
  }
  const r = 13.1;
  return {
    ...L,
    plane: { ...L.plane, r, rs: 16 - r + 1 },
    head: { ...L.head, r: 2.0, rs: r - 2.5 },
  };
};

/* ── insight ────────────────────────────────────────────────────────── */

export interface InsightLayout {
  /** The card the statement sits on. */
  card: Rect;
  /** Offset shadow-plane behind it, in grid units. */
  shadow: { dc: number; dr: number };
  cardFrom: Dir;
  shadowFrom: Dir;
  reveal: 'wipe' | 'iris';
  cardShape?: React.CSSProperties;
  align: 'left' | 'center';
  /** Accent mark above the card: a bar, or omitted for shaped cards. */
  bar?: { c: number; r: number; cs: number };
  /** Padding inside the card. Round cards need much more than square ones. */
  inset: number;
  insetTop: number;
  motif: Zone;
}

export const insightLayout = (cut: CutAxis, ratio: number): InsightLayout => {
  switch (familyOf(cut)) {
    case 'edge-h': {
      // wide and shallow, sitting low — a plate laid on a table
      const rs = clamp(ratio * 16 + 1.6, 7.4, 9.2);
      return {
        card: { c: 0.85, r: 16 - rs - 2.2, cs: 10.3, rs },
        shadow: { dc: 0.55, dr: 0.5 },
        cardFrom: 'left',
        shadowFrom: 'right',
        reveal: 'wipe',
        align: 'center',
        bar: { c: 4.5, r: 1.6, cs: 3 },
        inset: 64,
        insetTop: 64,
        motif: 'top-right',
      };
    }
    case 'edge-v': {
      // tall card pushed to the right, shadow to its left — reads as a stack
      const cs = clamp(12 * ratio - 0.9, 6.4, 8.2);
      return {
        card: { c: 12 - cs - 0.6, r: 2.6, cs, rs: 10.2 },
        shadow: { dc: -0.6, dr: 0.55 },
        cardFrom: 'right',
        shadowFrom: 'left',
        reveal: 'wipe',
        align: 'left',
        bar: { c: 0.8, r: 3.1, cs: 1.9 },
        inset: 56,
        insetTop: 56,
        motif: 'bottom-left',
      };
    }
    case 'angle': {
      return {
        card: { c: 0.7, r: 3.0, cs: 10.6, rs: 9.4 },
        shadow: { dc: 0.5, dr: 0.55 },
        cardFrom: 'left',
        shadowFrom: 'right',
        reveal: 'wipe',
        cardShape: { clipPath: 'polygon(0 0, 100% 6%, 100% 100%, 0 94%)' },
        align: 'center',
        inset: 64,
        insetTop: 92,
        motif: 'top-right',
      };
    }
    default: {
      const circle = cut === 'aperture';
      const cs = 9.4;
      const rs = circle ? cs * (90 / 84.375) : 9.8;
      return {
        card: { c: (12 - cs) / 2, r: (16 - rs) / 2 - 0.4, cs, rs },
        shadow: { dc: 0.4, dr: 0.45 },
        cardFrom: 'left',
        shadowFrom: 'right',
        reveal: circle ? 'iris' : 'wipe',
        cardShape: circle
          ? { borderRadius: '50%' }
          : { borderRadius: '50% 50% 8% 8% / 34% 34% 6% 6%' },
        align: 'center',
        // a circle only fits a square of side d/√2 — the inset is not decoration
        inset: circle ? 126 : 76,
        insetTop: circle ? 126 : 150,
        motif: 'bottom-left',
      };
    }
  }
};

/* ── cta ────────────────────────────────────────────────────────────── */

export interface CtaLayout {
  plane: Rect;
  from: Dir;
  planeStyle?: React.CSSProperties;
  reveal: 'wipe' | 'iris';
  eyebrow: Rect;
  head: Rect;
  headAlign: 'left' | 'center';
  headLines: number;
  note: Rect;
  noteAlign: 'left' | 'center';
  noteSurface: Surface;
  /** Where the action chip sits, and which plane it straddles. */
  chip: { c: number; r: number };
  chipAlign: 'left' | 'center';
  motif: Zone;
  chrome: Surface;
  chromeTicks: Surface;
}

export const ctaLayout = (cut: CutAxis, ratio: number): CtaLayout => {
  switch (familyOf(cut)) {
    case 'edge-h': {
      const band = clamp(ratio * 16 + 1.2, 6.2, 8.0);
      const CUT = 16 - band;
      return {
        plane: { c: 1.4, r: CUT, cs: 11.6, rs: band + 1 },
        from: 'right',
        reveal: 'wipe',
        eyebrow: { c: 0, r: 1.5, cs: 9, rs: 0.8 },
        head: { c: 0, r: 2.5, cs: 10.4, rs: CUT - 3.1 },
        headAlign: 'left',
        headLines: 4,
        note: { c: 2.4, r: CUT + 2.3, cs: 8.6, rs: 2.4 },
        noteAlign: 'left',
        noteSurface: 'accent',
        chip: { c: 1.0, r: CUT - 0.62 },
        chipAlign: 'left',
        motif: 'top-right',
        chrome: 'field',
        chromeTicks: 'accent',
      };
    }
    case 'edge-v': {
      const cs = clamp(12 * ratio, 6.4, 7.6);
      return {
        plane: { c: 12 - cs, r: -1, cs: cs + 1, rs: 18 },
        from: 'right',
        reveal: 'wipe',
        eyebrow: { c: 0, r: 1.5, cs: 5, rs: 0.8 },
        head: { c: 12 - cs + 0.5, r: 2.4, cs: cs - 1.1, rs: 6.4 },
        headAlign: 'left',
        headLines: 5,
        note: { c: 12 - cs + 0.5, r: 9.3, cs: cs - 1.4, rs: 2.6 },
        noteAlign: 'left',
        noteSurface: 'accent',
        chip: { c: 12 - cs - 1.9, r: 12.1 },
        chipAlign: 'left',
        motif: 'bottom-left',
        chrome: 'field',
        chromeTicks: 'accent',
      };
    }
    case 'angle': {
      const top = clamp(16 - ratio * 16 - 1.2, 5.4, 7.0);
      // the raked edge is 2+ rows lower on the left than on the right; type and
      // the chip have to key off THAT line, not off the plane's bounding box
      const leftEdge = top + DIAGONAL_DROP * (17 - top);
      return {
        plane: { c: -1, r: top, cs: 14, rs: 17 - top },
        from: 'right',
        planeStyle: planeShape('diagonal'),
        reveal: 'wipe',
        eyebrow: { c: 0, r: 1.2, cs: 9, rs: 0.8 },
        head: { c: 0, r: 2.2, cs: 10.2, rs: leftEdge - 2.7 },
        headAlign: 'left',
        headLines: 4,
        note: { c: 0, r: leftEdge + 1.3, cs: 10.4, rs: 2.4 },
        noteAlign: 'left',
        noteSurface: 'accent',
        chip: { c: 0.8, r: leftEdge - 0.62 },
        chipAlign: 'left',
        motif: 'top-right',
        chrome: 'accent',
        chromeTicks: 'accent',
      };
    }
    default: {
      const circle = cut === 'aperture';
      const cs = circle ? 9.2 : 12.6;
      const rs = circle ? cs * (90 / 84.375) : clamp(ratio * 16 + 2.2, 8.4, 9.8);
      const r = 16 - (circle ? rs * 0.78 : rs - 1);
      return {
        plane: { c: (12 - cs) / 2, r, cs, rs: circle ? rs : rs + 1 },
        from: 'up',
        planeStyle: planeShape(circle ? 'aperture' : 'arc'),
        reveal: circle ? 'iris' : 'wipe',
        eyebrow: { c: 0, r: 1.2, cs: 12, rs: 0.8 },
        head: { c: 0.6, r: 2.2, cs: 10.8, rs: r - 2.6 },
        headAlign: 'center',
        headLines: 4,
        note: { c: 2.8, r: r + 2.5, cs: 6.4, rs: 2.4 },
        noteAlign: 'center',
        noteSurface: 'accent',
        chip: { c: 4.05, r: r + 0.55 },
        chipAlign: 'center',
        motif: 'top-right',
        chrome: circle ? 'field' : 'accent',
        chromeTicks: circle ? 'field' : 'accent',
      };
    }
  }
};

/* ── context ────────────────────────────────────────────────────────── */

export interface ContextLayout {
  plane: Rect;
  from: Dir;
  planeStyle?: React.CSSProperties;
  eyebrow: Rect;
  head: Rect;
  headLines: number;
  /** Paragraph region inside the plane, and how far in from its edges. */
  body: Rect;
  bodyInset: number;
  bodyLines: number;
  /** Accent rule in the open gutter, tying head to plane. */
  rule: { c: number; r: number; len: number };
  motif: Zone;
  motifOn: Surface;
}

/**
 * CONTEXT is an L-shaped cut in every family: the headline always gets the full
 * measure across the top, because an earlier version put it in a narrow column
 * and one long word crushed it to 48px. What the Cut changes is where the
 * paragraph plane sits and how its leading edge is shaped.
 */
export const contextLayout = (cut: CutAxis, ratio: number): ContextLayout => {
  const fam = familyOf(cut);

  if (fam === 'edge-v') {
    const cs = clamp(12 * ratio + 0.8, 6.4, 8.0);
    const c = 12 - cs;
    return {
      plane: { c, r: 5.5, cs: cs + 1, rs: 11.5 },
      from: 'right',
      eyebrow: { c: 0, r: 0.95, cs: 9, rs: 0.8 },
      head: { c: 0, r: 1.9, cs: 11.4, rs: 3.3 },
      headLines: 3,
      body: { c, r: 6.1, cs: cs - 0.1, rs: 8.4 },
      bodyInset: 44,
      bodyLines: 9,
      rule: { c: 0.55, r: 6.1, len: 6.4 },
      motif: 'bottom-left',
      motifOn: 'field',
    };
  }

  const rs = clamp(ratio * 16 + 1.6, 7.0, 8.6);
  const r = 15.2 - rs;
  const planeStyle =
    fam === 'angle'
      ? { clipPath: 'polygon(0 11%, 100% 0, 100% 100%, 0 100%)' }
      : fam === 'curve'
      ? { borderTopLeftRadius: cut === 'aperture' ? 300 : 190 }
      : undefined;

  return {
    plane: { c: 2.6, r, cs: 10.9, rs: rs + 1 },
    from: 'right',
    planeStyle,
    eyebrow: { c: 0, r: 1.3, cs: 9, rs: 0.8 },
    head: { c: 0, r: 2.3, cs: 10.6, rs: r - 2.5 },
    headLines: 3,
    body: { c: 2.6, r: r + (fam === 'curve' ? 1.5 : fam === 'angle' ? 1.1 : 0.5), cs: 9.9, rs: rs - 1.4 },
    bodyInset: 40,
    bodyLines: 7,
    rule: { c: 0.9, r: r + 0.35, len: rs - 1 },
    motif: 'top-right',
    motifOn: 'field',
  };
};

/* ── stat ───────────────────────────────────────────────────────────── */

export interface StatLayout {
  plane: Rect;
  from: Dir;
  planeStyle?: React.CSSProperties;
  eyebrow: Rect;
  numeral: Rect;
  /** How the measurement is drawn. A ring reads better inside curved cuts. */
  gauge: 'bar-h' | 'bar-v' | 'ring';
  gaugeRect: Rect;
  label: Rect;
  labelSurface: Surface;
  labelInset: number;
  motif: Zone;
  motifOn: Surface;
  chrome: Surface;
  chromeTicks?: Surface;
}

export const statLayout = (cut: CutAxis, ratio: number): StatLayout => {
  switch (familyOf(cut)) {
    case 'edge-v': {
      // the bar stands up as a column and the plane owns the right side
      const cs = clamp(12 * ratio - 0.4, 5.4, 6.8);
      const c = 12 - cs;
      return {
        plane: { c, r: -1, cs: cs + 1, rs: 18 },
        from: 'right',
        eyebrow: { c: 0, r: 1.3, cs: 5, rs: 0.8 },
        numeral: { c: 0, r: 2.2, cs: c - 0.2, rs: 4.2 },
        gauge: 'bar-v',
        gaugeRect: { c: 0, r: 7.0, cs: 1.4, rs: 6.4 },
        label: { c: c + 0.1, r: 2.6, cs: cs - 0.2, rs: 10 },
        labelSurface: 'block',
        labelInset: 44,
        motif: 'bottom-left',
        motifOn: 'field',
        chrome: 'field',
        chromeTicks: 'block',
      };
    }
    case 'angle': {
      const CUT = clamp(16 - ratio * 16 + 0.6, 8.4, 9.4);
      return {
        plane: { c: -1, r: CUT, cs: 14, rs: 17 - CUT },
        from: 'up',
        planeStyle: planeShape('diagonal'),
        eyebrow: { c: 0, r: 1.2, cs: 9, rs: 0.8 },
        numeral: { c: 0, r: 2.1, cs: 11, rs: 4.4 },
        gauge: 'bar-h',
        gaugeRect: { c: 0, r: 6.7, cs: 12, rs: 1.6 },
        label: { c: 0, r: CUT + 2.3, cs: 12, rs: 3.6 },
        labelSurface: 'block',
        labelInset: 0,
        motif: 'top-right',
        motifOn: 'field',
        chrome: 'block',
      };
    }
    case 'curve': {
      const CUT = clamp(16 - ratio * 16 + 0.9, 8.6, 9.6);
      return {
        plane: { c: -1, r: CUT, cs: 14, rs: 17 - CUT },
        from: 'up',
        planeStyle: { borderRadius: '46% 46% 0 0 / 17% 17% 0 0' },
        eyebrow: { c: 0, r: 1.3, cs: 9, rs: 0.8 },
        numeral: { c: 0, r: 2.4, cs: 6.7, rs: 4.2 },
        gauge: 'ring',
        gaugeRect: { c: 6.9, r: 1.9, cs: 4.4, rs: 4.7 },
        label: { c: 0, r: CUT + 0.8, cs: 12, rs: 4.2 },
        labelSurface: 'block',
        labelInset: 0,
        motif: 'bottom-left',
        motifOn: 'block',
        chrome: 'block',
      };
    }
    default: {
      const CUT = clamp(16 - ratio * 16 + 3.0, 8.8, 9.8);
      return {
        plane: { c: -1, r: CUT, cs: 14, rs: 17 - CUT },
        from: 'up',
        eyebrow: { c: 0, r: 1.3, cs: 9, rs: 0.8 },
        numeral: { c: 0, r: 2.3, cs: 11, rs: 4.6 },
        gauge: 'bar-h',
        gaugeRect: { c: 0, r: 7.1, cs: 12, rs: 1.6 },
        label: { c: 0, r: CUT + 0.6, cs: 12, rs: 4.4 },
        labelSurface: 'block',
        labelInset: 0,
        motif: 'top-right',
        motifOn: 'field',
        chrome: 'block',
      };
    }
  }
};
