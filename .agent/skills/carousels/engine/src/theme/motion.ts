/**
 * Motion grammar. Templates never write raw interpolate() calls for entrances —
 * they ask the timeline for a beat and hand it to a motion function, which
 * returns CSSProperties.
 *
 * Guarantees:
 *  - everything settles well before the last frame (loop-safe still poster)
 *  - blocks wipe (opaque translate), type rises behind masks, marks draw
 *  - the only continuous motion is `ambient`, which completes exactly one
 *    sine period over the clip so the loop seam is invisible
 */

import { interpolate, Easing } from 'remotion';
import { MotionPersonality } from '../types';
import { CANVAS } from './scale';

export interface Span {
  from: number;
  dur: number;
}

const easings: Record<MotionPersonality, (n: number) => number> = {
  snappy: Easing.bezier(0.2, 0.9, 0.2, 1),
  measured: Easing.bezier(0.25, 0.46, 0.45, 0.94),
  precise: Easing.bezier(0.4, 0, 0.2, 1),
  gentle: Easing.bezier(0.33, 0, 0.67, 1),
};

const OVERSHOOT = Easing.bezier(0.34, 1.4, 0.64, 1);

export interface Timeline {
  /** Opaque plane wipes. */
  block: (i?: number) => Span;
  /** Display/body type rises behind a mask. */
  type: (i?: number) => Span;
  /** Geometric marks draw in. */
  mark: (i?: number) => Span;
  /** Small details, labels, chrome. */
  detail: (i?: number) => Span;
  /** Arbitrary ms -> frame span. */
  at: (ms: number, durMs?: number) => Span;
  ease: (n: number) => number;
  frames: (ms: number) => number;
}

export const timeline = (personality: MotionPersonality, tempo = 1): Timeline => {
  const frames = (ms: number) => Math.round(((ms / tempo) / 1000) * CANVAS.fps);
  const span = (startMs: number, durMs: number): Span => ({
    from: frames(startMs),
    dur: Math.max(1, frames(durMs)),
  });

  return {
    block: (i = 0) => span(0 + i * 180, 340),
    type: (i = 0) => span(300 + i * 140, 400),
    mark: (i = 0) => span(420 + i * 130, 400),
    detail: (i = 0) => span(700 + i * 120, 380),
    at: (ms, durMs = 400) => span(ms, durMs),
    ease: easings[personality] ?? easings.measured,
    frames,
  };
};

/** 0..1 across a span. Exported for marks that animate an attribute, not a style. */
export const progress = (frame: number, s: Span, ease: (n: number) => number) =>
  interpolate(frame, [s.from, s.from + s.dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

const p = progress;

export type Dir = 'left' | 'right' | 'up' | 'down';

/** Opaque plane slides in from an edge. No fade — a wipe reads stronger. */
export const wipeIn = (
  frame: number,
  s: Span,
  dir: Dir,
  ease: (n: number) => number
): React.CSSProperties => {
  const t = p(frame, s, ease);
  const off = (1 - t) * 101;
  const map: Record<Dir, string> = {
    left: `translateX(${-off}%)`,
    right: `translateX(${off}%)`,
    up: `translateY(${off}%)`,
    down: `translateY(${-off}%)`,
  };
  return { transform: map[dir] };
};

/** Reveal existing content by uncovering it along an axis. */
export const maskIn = (
  frame: number,
  s: Span,
  dir: Dir,
  ease: (n: number) => number
): React.CSSProperties => {
  const t = p(frame, s, ease);
  const hidden = (1 - t) * 100;
  const map: Record<Dir, string> = {
    left: `inset(0 ${hidden}% 0 0)`,
    right: `inset(0 0 0 ${hidden}%)`,
    up: `inset(${hidden}% 0 0 0)`,
    down: `inset(0 0 ${hidden}% 0)`,
  };
  return { clipPath: map[dir] };
};

/** Type rises into place. Pair with a parent that has overflow:hidden. */
export const riseIn = (
  frame: number,
  s: Span,
  ease: (n: number) => number,
  distance = 56
): React.CSSProperties => {
  const t = p(frame, s, ease);
  return { opacity: t, transform: `translateY(${(1 - t) * distance}px)` };
};

/** Fade + small lift, for body copy and details. */
export const fadeUp = (
  frame: number,
  s: Span,
  ease: (n: number) => number,
  distance = 18
): React.CSSProperties => {
  const t = p(frame, s, ease);
  return { opacity: t, transform: `translateY(${(1 - t) * distance}px)` };
};

/** Rules, ticks and bars draw along one axis. */
export const drawIn = (
  frame: number,
  s: Span,
  axis: 'x' | 'y',
  ease: (n: number) => number,
  origin = axis === 'x' ? 'left center' : 'top center'
): React.CSSProperties => {
  const t = p(frame, s, ease);
  return {
    transform: axis === 'x' ? `scaleX(${t})` : `scaleY(${t})`,
    transformOrigin: origin,
  };
};

/** Badges, dots, avatars — slight overshoot so it lands with weight. */
export const popIn = (frame: number, s: Span): React.CSSProperties => {
  const t = p(frame, s, OVERSHOOT);
  return { opacity: interpolate(t, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }), transform: `scale(${t})` };
};

/** Circular aperture / arc reveal. */
export const irisIn = (
  frame: number,
  s: Span,
  ease: (n: number) => number
): React.CSSProperties => {
  const t = p(frame, s, ease);
  return { clipPath: `circle(${t * 78}% at 50% 50%)` };
};

/**
 * The only continuous motion in the system: exactly one sine period across the
 * whole clip, so frame 0 and the final frame share the same offset.
 */
export const ambient = (frame: number, duration: number, amplitudePx = 3) =>
  Math.sin((frame / Math.max(1, duration)) * Math.PI * 2) * amplitudePx;

/**
 * Count-up that preserves any non-numeric prefix/suffix and decimal precision.
 * "3x" -> 0x…3x, "$1.2M" -> $0.0M…$1.2M, "99%" -> 0%…99%.
 */
export const countUp = (
  frame: number,
  s: Span,
  target: string,
  ease: (n: number) => number
): string => {
  const m = /^([^\d.-]*)(-?[\d,]*\.?\d+)(.*)$/.exec(String(target).trim());
  if (!m) return String(target);
  const [, prefix, numRaw, suffix] = m;
  const digits = numRaw.replace(/,/g, '');
  const value = parseFloat(digits);
  if (!isFinite(value)) return String(target);

  const decimals = digits.includes('.') ? digits.split('.')[1].length : 0;
  const grouped = numRaw.includes(',');
  const t = p(frame, s, ease);
  const current = value * t;
  const shown = decimals
    ? current.toFixed(decimals)
    : String(Math.round(current));
  const withGroups = grouped
    ? Number(shown).toLocaleString('en-US')
    : shown;

  return `${prefix}${withGroups}${suffix}`;
};

/**
 * One beat after the composition has settled.
 *
 * Most of a clip is a held frame — entrances finish in the first second and a
 * half and nothing moves again. This gives the slide a second gesture: it runs
 * late, finishes before the settle window opens, and leaves the final frame
 * exactly as still as it was. Returns 0..1.
 */
export const afterBeat = (frame: number, duration: number, ease: (n: number) => number) => {
  const dur = Math.round(CANVAS.fps * 0.5);
  // finishes 0.1s clear of the 0.6s settle window, so the poster frame and the
  // loop seam are both still frames no matter how the duration rounds
  const end = duration - Math.round(CANVAS.fps * 0.7);
  const from = Math.max(0, end - dur);
  return p(frame, { from, dur }, ease);
};

/** True once every entrance in the clip has finished. */
export const isSettled = (frame: number, duration: number) =>
  frame >= duration - Math.round(CANVAS.fps * 0.6);
