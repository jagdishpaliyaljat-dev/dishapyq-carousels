import React from 'react';
import { useVideoConfig } from 'remotion';
import { FullTheme, utilityFont, utilityWeight } from '../theme/resolveTheme';
import { Timeline, fadeUp, drawIn, afterBeat } from '../theme/motion';
import { GRID, TRACKING, CANVAS } from '../theme/scale';
import { alpha } from '../theme/contrast';
import { Surface } from './Type';

/**
 * Stitch marks — the one device that crosses the seam between slides.
 *
 * Each pair of adjacent slides shares a seam, and both sides of that seam draw
 * a bar at the same height: the outgoing slide at its right edge, the incoming
 * slide at its left. Swiping lines the two up, so the mark appears to continue
 * across the gap rather than each slide starting over.
 *
 * The height walks down the frame as the carousel progresses, so position
 * encodes how far in the reader is — the same job the ticks do, said in the
 * geometry instead of in a widget.
 *
 * The bar is two-tone on purpose. A single accent bar vanishes wherever the
 * accent happens to sit on a low-contrast plane; a bar that is part accent and
 * part field ink cannot disappear against either.
 */
const Stitch: React.FC<{
  theme: FullTheme;
  t: Timeline;
  frame: number;
  index: number;
  total: number;
}> = ({ theme, t, frame, index, total }) => {
  const { durationInFrames } = useVideoConfig();
  const seams = Math.max(1, total - 1);
  const seamY = (k: number) =>
    (0.21 + 0.56 * ((k - 1) / Math.max(1, seams - 1))) * CANVAS.height;

  // the forward stitch extends once the slide has settled — the clip's second
  // and last gesture, finished before the still-poster window opens
  const nudge = afterBeat(frame, durationInFrames, t.ease) * 26;

  const bar = (side: 'left' | 'right', k: number, length: number, beat: number) => (
    <div
      key={side}
      style={{
        position: 'absolute',
        [side]: 0,
        top: seamY(k),
        width: length + (side === 'right' ? nudge : 0),
        height: 11,
        display: 'flex',
        // the ink half touches the canvas edge on both sides of a seam, so the
        // two bars meet as one continuous mark when the slides are swiped past.
        // Forced LTR because flex row otherwise follows the writing direction.
        direction: 'ltr',
        flexDirection: side === 'right' ? 'row' : 'row-reverse',
        ...drawIn(frame, t.mark(beat), 'x', t.ease, `${side} center`),
      }}
    >
      <div style={{ flex: 3, backgroundColor: theme.palette.accent }} />
      <div style={{ flex: 2, backgroundColor: alpha(theme.palette.fieldInk, 0.5) }} />
    </div>
  );

  // "forward" is whichever edge the reader swipes toward
  const forward = theme.direction === 'rtl' ? 'left' : 'right';
  const back = forward === 'right' ? 'left' : 'right';

  return (
    <>
      {index > 1 ? bar(back, index - 1, 54, 1) : null}
      {index < total ? bar(forward, index, 92, 3) : null}
    </>
  );
};

/**
 * Identical on all fourteen roles — this is what makes a carousel read as one
 * post instead of fourteen unrelated posters. Beat name on the left, position
 * ticks on the right, both hung off the bottom margin, plus the stitch marks
 * that tie each slide to its neighbours.
 */
export const Chrome: React.FC<{
  theme: FullTheme;
  t: Timeline;
  frame: number;
  index: number;
  total: number;
  label: string;
  surface?: Surface;
  /**
   * The ticks sit at the opposite edge, which is sometimes a different plane —
   * the CTA's label is on the field while its ticks are on the accent plane.
   * Defaults to `surface`.
   */
  ticksSurface?: Surface;
}> = ({ theme, t, frame, index, total, label, surface = 'field', ticksSurface }) => {
  const inkOnPlane = (s: Surface) =>
    s === 'field'
      ? theme.palette.fieldInk
      : s === 'block'
      ? theme.palette.blockInk
      : theme.palette.accentInk;

  const ink = inkOnPlane(surface);
  const tickPlane = ticksSurface ?? surface;
  const tickInk = inkOnPlane(tickPlane);
  // on the accent plane the accent itself is invisible; use its ink instead
  const activeTick = tickPlane === 'accent' ? tickInk : theme.palette.accent;

  return (
    <>
    <Stitch theme={theme} t={t} frame={frame} index={index} total={total} />
    <div
      style={{
        position: 'absolute',
        left: GRID.margin,
        right: GRID.margin,
        bottom: GRID.margin - 8,
        height: 26,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...fadeUp(frame, t.detail(4), t.ease, 8),
      }}
    >
      <div
        style={{
          fontFamily: utilityFont(theme),
          fontWeight: utilityWeight(theme),
          fontSize: 19,
          letterSpacing: TRACKING.label,
          textTransform: 'uppercase',
          color: alpha(ink, 0.62),
        }}
      >
        {theme.wordmark ? (
          <>
            <span style={{ color: alpha(ink, 0.9) }}>{theme.wordmark}</span>
            <span style={{ opacity: 0.45, padding: '0 10px' }}>/</span>
          </>
        ) : null}
        {label}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        {Array.from({ length: total }).map((_, i) => {
          const active = i === index - 1;
          return (
            <div
              key={i}
              style={{
                width: active ? 26 : 9,
                height: 4,
                backgroundColor: active ? activeTick : alpha(tickInk, 0.34),
              }}
            />
          );
        })}
      </div>
    </div>
    </>
  );
};

/**
 * Thin accent rail along one edge. Optional per template; used where a
 * composition needs its Cut restated at the canvas boundary.
 */
export const Rail: React.FC<{
  theme: FullTheme;
  t: Timeline;
  frame: number;
  side: 'left' | 'top' | 'right' | 'bottom';
  thickness?: number;
  color?: string;
  beat?: number;
}> = ({ theme, t, frame, side, thickness = 10, color, beat = 1 }) => {
  const vertical = side === 'left' || side === 'right';
  return (
    <div
      style={{
        position: 'absolute',
        [side]: 0,
        ...(vertical
          ? { top: 0, width: thickness, height: CANVAS.height }
          : { left: 0, height: thickness, width: CANVAS.width }),
        backgroundColor: color ?? theme.palette.accent,
        ...drawIn(
          frame,
          t.mark(beat),
          vertical ? 'y' : 'x',
          t.ease,
          vertical ? 'top center' : 'left center'
        ),
      }}
    />
  );
};
