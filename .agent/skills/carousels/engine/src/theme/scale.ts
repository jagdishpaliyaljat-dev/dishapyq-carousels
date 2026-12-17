/** Canvas, grid and type scale. Every size in the system comes from here. */

import { ExportPreset } from '../types';

export const PRESET_DIMENSIONS: Record<ExportPreset, { width: number; height: number; margin: number }> = {
  'ig-portrait': { width: 1080, height: 1350, margin: 72 },
  'x-square': { width: 1080, height: 1080, margin: 64 },
  'x-landscape': { width: 1200, height: 675, margin: 48 },
};

export const CANVAS: { width: number; height: number; fps: number } = {
  width: 1080,
  height: 1350,
  fps: 30,
};

export const GRID: {
  cols: number;
  rows: number;
  unitX: number;
  unitY: number;
  margin: number;
} = {
  cols: 12,
  rows: 16,
  unitX: CANVAS.width / 12, // 90
  unitY: CANVAS.height / 16, // 84.375
  margin: 72,
};

/** Switch active canvas dimensions for a given export preset. */
export const setCanvasPreset = (preset: ExportPreset = 'ig-portrait') => {
  const dims = PRESET_DIMENSIONS[preset] ?? PRESET_DIMENSIONS['ig-portrait'];
  CANVAS.width = dims.width;
  CANVAS.height = dims.height;
  GRID.unitX = dims.width / GRID.cols;
  GRID.unitY = dims.height / GRID.rows;
  GRID.margin = dims.margin;
  return CANVAS;
};

/** Grid units -> px, horizontal / vertical. */
export const ux = (n: number) => n * GRID.unitX;
export const uy = (n: number) => n * GRID.unitY;

export const TYPE = {
  numeral: 300,
  d1: 152,
  d2: 120,
  d3: 96,
  d4: 76,
  d5: 60,
  b1: 40,
  b2: 33,
  b3: 27,
  label: 21,
} as const;

export type TypeToken = keyof typeof TYPE;

export const LEADING = {
  numeral: 0.86,
  display: 1.04,
  displayLoose: 1.12,
  body: 1.45,
  label: 1,
} as const;

/** 8pt spacing scale. */
export const S = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 40,
  xl: 64,
  xxl: 96,
} as const;

export const TRACKING = {
  label: '0.14em',
  displayTight: '-0.02em',
  numeral: '-0.04em',
} as const;
