import React from 'react';
import { Region, RegionProps } from './Region';
import { FullTheme } from '../theme/resolveTheme';
import { Span, wipeIn, irisIn, Dir, Timeline } from '../theme/motion';
import { contrastRatio, alpha } from '../theme/contrast';

/**
 * An opaque colour plane. The unit of composition — every slide is 1–3 of these
 * carving the field. Enters by wiping along its own edge.
 */
export const Block: React.FC<
  Omit<RegionProps, 'style'> & {
    theme: FullTheme;
    t: Timeline;
    frame: number;
    color: string;
    from: Dir;
    beat?: number;
    span?: Span;
    radius?: number | string;
    blend?: boolean;
    /** Aperture-cut planes open from the centre instead of sliding in. */
    reveal?: 'wipe' | 'iris';
    style?: React.CSSProperties;
  }
> = ({
  c,
  r,
  cs,
  rs,
  theme,
  t,
  frame,
  color,
  from,
  beat = 0,
  span,
  radius,
  blend,
  reveal = 'wipe',
  style,
  children,
  clip,
}) => {
  const s = span ?? t.block(beat);

  /**
   * An inverted slide paints planes against a field they were never chosen for,
   * and a plane that fails 3:1 against its background stops reading as a block.
   * Drawing its edge is the print answer: the shape is defined by a line rather
   * than by luminance, so the composition survives the swap.
   */
  const needsEdge = theme.invert && contrastRatio(color, theme.palette.field) < 3;
  const edge = needsEdge
    ? `inset 0 0 0 ${theme.archetype.stroke + 1}px ${alpha(theme.palette.fieldInk, 0.55)}`
    : undefined;

  return (
    <Region c={c} r={r} cs={cs} rs={rs} clip={clip} style={{ overflow: clip ? 'hidden' : 'visible' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: color,
          // archetype.radius === 999 means "round motifs", not round planes;
          // planes stay hard-edged unless a template asks otherwise.
          borderRadius: radius ?? (theme.archetype.radius === 999 ? 0 : theme.archetype.radius),
          mixBlendMode: blend && theme.archetype.blendOverlaps ? 'multiply' : undefined,
          boxShadow: edge,
          ...style,
          // the reveal owns transform/clipPath and must win over `style`
          ...(reveal === 'iris' ? irisIn(frame, s, t.ease) : wipeIn(frame, s, from, t.ease)),
        }}
      />
      {children}
    </Region>
  );
};
