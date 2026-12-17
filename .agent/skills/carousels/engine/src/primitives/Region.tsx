import React from 'react';
import { TextDirection } from '../types';
import { GRID, ux, uy, CANVAS } from '../theme/scale';

/**
 * Writing direction for the whole slide. Canvas provides it; Region consumes it.
 *
 * Mirroring at this one point is what makes RTL a switch rather than a rewrite:
 * every plane, every type block and every mark is placed through Region, so
 * flipping the column axis here flips the entire composition. Templates keep
 * describing layouts left-to-right and never think about it.
 */
export const DirectionContext = React.createContext<TextDirection>('ltr');
export const useDirection = () => React.useContext(DirectionContext);

/**
 * Absolute placement on the 12x16 grid. Absolute rather than CSS grid so blocks
 * can bleed off-canvas (negative coords, spans past the edge) — bleeding planes
 * are most of what makes a composition feel designed rather than boxed.
 *
 * Coordinates are 0-based grid units and may be fractional.
 */
export interface RegionProps {
  c: number;
  r: number;
  cs: number;
  rs: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  /** Clip children to this region — needed for masked type rises. */
  clip?: boolean;
}

/** Left edge in px, mirrored when the slide reads right to left. */
const originX = (c: number, cs: number, dir: TextDirection) =>
  dir === 'rtl' ? CANVAS.width - ux(c + cs) : ux(c);

export const Region: React.FC<RegionProps> = ({ c, r, cs, rs, style, children, clip }) => {
  const dir = useDirection();
  return (
    <div
      style={{
        position: 'absolute',
        left: originX(c, cs, dir),
        top: uy(r),
        width: ux(cs),
        height: uy(rs),
        overflow: clip ? 'hidden' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Region inset by the standard margin — for type that must respect safe area. */
export const SafeRegion: React.FC<RegionProps> = ({ c, r, cs, rs, style, children, clip }) => {
  const dir = useDirection();
  const startPad = c === 0 ? GRID.margin : 0;
  const endPad = c + cs >= GRID.cols ? GRID.margin : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: originX(c, cs, dir) + (dir === 'rtl' ? endPad : startPad),
        top: uy(r) + (r === 0 ? GRID.margin : 0),
        width: ux(cs) - startPad - endPad,
        height: uy(rs) - (r === 0 ? GRID.margin : 0) - (r + rs >= GRID.rows ? GRID.margin : 0),
        overflow: clip ? 'hidden' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
