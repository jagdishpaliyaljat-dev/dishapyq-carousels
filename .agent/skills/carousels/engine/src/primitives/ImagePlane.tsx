import React from 'react';
import { Img, staticFile } from 'remotion';
import { Region, RegionProps } from './Region';
import { FullTheme } from '../theme/resolveTheme';
import { Timeline, wipeIn, irisIn, Dir } from '../theme/motion';

/**
 * A photograph used as a PLANE, not as a background.
 *
 * The system is typographic and geometric, and a full-bleed photo behind text
 * would undo that in one slide. So an image gets the same treatment a colour
 * plane gets: it occupies a region on the grid, it can bleed off an edge, it
 * wipes in on the same beat, and it is duotoned into the palette so it belongs
 * to the run rather than importing its own colour scheme.
 *
 * Duotone is done the print way — a multiply pass for the shadows and a screen
 * pass for the highlights — over a desaturated original. Two palette colours in,
 * one image out, and the accent still reads as the accent.
 */
export const ImagePlane: React.FC<
  Omit<RegionProps, 'style'> & {
    theme: FullTheme;
    t: Timeline;
    frame: number;
    src: string;
    from: Dir;
    /** Which palette pair to map into. */
    tone?: 'block' | 'accent';
    /** Where to crop from when the aspect ratio does not match the region. */
    focus?: 'center' | 'top' | 'bottom';
    beat?: number;
    reveal?: 'wipe' | 'iris';
    radius?: number | string;
  }
> = ({
  c,
  r,
  cs,
  rs,
  theme,
  t,
  frame,
  src,
  from,
  tone = 'block',
  focus = 'center',
  beat = 0,
  reveal = 'wipe',
  radius,
}) => {
  const span = t.block(beat);
  const shadow = tone === 'accent' ? theme.palette.accent : theme.palette.block;
  const highlight = tone === 'accent' ? theme.palette.accentInk : theme.palette.blockInk;
  // remote and inline sources pass through; everything else is a file in public/
  const url = /^(https?:|data:)/.test(src) ? src : staticFile(src);

  return (
    <Region c={c} r={r} cs={cs} rs={rs} clip>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          borderRadius: radius ?? (theme.archetype.radius === 999 ? 0 : theme.archetype.radius),
          ...(reveal === 'iris' ? irisIn(frame, span, t.ease) : wipeIn(frame, span, from, t.ease)),
        }}
      >
        <Img
          src={url}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: focus,
            filter: 'grayscale(1) contrast(1.12) brightness(1.02)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: shadow,
            mixBlendMode: 'multiply',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: highlight,
            mixBlendMode: 'screen',
            opacity: 0.82,
          }}
        />
      </div>
    </Region>
  );
};
