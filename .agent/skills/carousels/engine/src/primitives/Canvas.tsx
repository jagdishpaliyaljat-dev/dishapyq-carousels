import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FullTheme } from '../theme/resolveTheme';
import { CANVAS } from '../theme/scale';
import { alpha } from '../theme/contrast';
import { DirectionContext } from './Region';

/** Field texture. Static (no per-frame cost), archetype-specific, very low contrast. */
const Texture: React.FC<{ theme: FullTheme }> = ({ theme }) => {
  const { texture, palette } = { texture: theme.archetype.texture, palette: theme.palette };
  if (texture === 'none') return null;

  if (texture === 'dots') {
    return (
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${alpha(palette.fieldInk, 0.14)} 1.5px, transparent 1.6px)`,
          backgroundSize: '30px 30px',
        }}
      />
    );
  }

  if (texture === 'grid') {
    return (
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${alpha(palette.fieldInk, 0.08)} 1px, transparent 1px), linear-gradient(90deg, ${alpha(
            palette.fieldInk,
            0.08
          )} 1px, transparent 1px)`,
          backgroundSize: '45px 45px',
        }}
      />
    );
  }

  // grain — inline SVG turbulence, rasterised once by the browser
  const grain = `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/></filter><rect width="180" height="180" filter="url(%23n)" opacity="0.5"/></svg>`
  )}`;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url("${grain}")`,
        backgroundSize: '180px 180px',
        opacity: 0.09,
        mixBlendMode: 'multiply',
      }}
    />
  );
};

/**
 * Slide root. Paints the field, lays the texture, then stacks children as
 * absolutely-positioned layers on the 12x16 grid (see Region).
 */
export const Canvas: React.FC<{
  theme: FullTheme;
  children: React.ReactNode;
  field?: string;
}> = ({ theme, children, field }) => (
  <DirectionContext.Provider value={theme.direction}>
    <AbsoluteFill
      style={{
        width: CANVAS.width,
        height: CANVAS.height,
        backgroundColor: field ?? theme.palette.field,
        overflow: 'hidden',
        // the CSS direction handles inline flow and logical padding; Region
        // handles the grid. Both are needed for a mirrored composition.
        direction: theme.direction,
      }}
    >
      <Texture theme={theme} />
      {children}
    </AbsoluteFill>
  </DirectionContext.Provider>
);
