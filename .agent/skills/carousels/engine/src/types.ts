/**
 * Shared contract between the planner (JSON on disk) and the renderer (React).
 *
 * SINGLE SOURCE OF TRUTH for template role names. scripts/validate-plan.mjs
 * parses the TEMPLATE_ROLES array below at runtime, so the gate can never drift
 * from what SlideComposition actually routes.
 */

export const TEMPLATE_ROLES = [
  'hook',
  'context',
  'insight',
  'listicle-item',
  'stat',
  'quote',
  'before-after',
  'step',
  'cta',
  'comparison',
  'testimonial',
  'stat-grid',
  'timeline',
  'spotlight',
  'mcq-question',
  'mcq-answer',
] as const;

export type TemplateRole = (typeof TEMPLATE_ROLES)[number];

export const EXPORT_PRESETS = ['ig-portrait', 'x-square', 'x-landscape'] as const;
export type ExportPreset = (typeof EXPORT_PRESETS)[number];

export const ARCHETYPE_KEYS = [
  'instrument',
  'broadside',
  'riso',
  'terrace',
  'blueprint',
  'aperture',
  'clinic',
  'track',
  'atlas',
  'gallery',
] as const;

export type ArchetypeKey = (typeof ARCHETYPE_KEYS)[number];

/** Semantic color roles. Templates only ever ask for these — never raw hex. */
export interface Palette {
  field: string;
  fieldInk: string;
  block: string;
  blockInk: string;
  accent: string;
  accentInk: string;
  quiet: string;
}

export type CutAxis = 'vertical' | 'horizontal' | 'diagonal' | 'arc' | 'aperture';

/** Which plane a piece of content is painted on. Decides which ink it gets. */
export type Surface = 'field' | 'block' | 'accent';

export type MotifKind =
  | 'ticks'
  | 'rules'
  | 'blobs'
  | 'arcs'
  | 'hairline'
  | 'registration'
  | 'waves'
  | 'stack'
  | 'lanes';

export interface FontRole {
  /** Key into FONT_REGISTRY — validated by the gate. */
  family: string;
  weight: number;
}

export interface Archetype {
  key: ArchetypeKey;
  name: string;
  /** Human-facing tone words, used by the planner to pick a match. */
  tone: string[];
  palette: Palette;
  fonts: {
    display: FontRole;
    body: FontRole;
    utility: FontRole;
  };
  motif: MotifKind;
  cut: CutAxis;
  texture: 'none' | 'dots' | 'grain' | 'grid';
  /** Multiply-blend overlaps (riso). */
  blendOverlaps?: boolean;
  /** Colour for **emphasis** text on the field. Must clear 4.5:1 against field. */
  emphasis: string;
  /** Emphasis renders as coloured type, or as field ink on an accent marker. */
  emphasisStyle: 'tint' | 'marker';
  /** Share of the canvas the dominant block takes along the Cut axis. */
  cutRatio: number;
  /** Corner language. 999 means "round motifs" — planes stay hard-edged. */
  radius: number;
  /** Stroke weight for rules and marks. */
  stroke: number;
}

export type MotionPersonality = 'snappy' | 'measured' | 'precise' | 'gentle';

export type TextDirection = 'ltr' | 'rtl';

/**
 * What a real user arrives with: one colour, a name, and sometimes a typeface.
 * Everything here is optional and everything is re-checked — a brand accent
 * that fails contrast is corrected rather than accepted.
 */
export interface BrandKit {
  /** Replaces the archetype accent. Its ink is recomputed, not supplied. */
  accent?: string;
  /** Set small in the chrome on every slide. Keep it under ~18 characters. */
  wordmark?: string;
}

export interface Theme {
  name: string;
  archetype: ArchetypeKey;
  /** Optional palette overrides. Gate re-checks contrast after merge. */
  paletteOverrides?: Partial<Palette>;
  /** Registry keys replacing the archetype's type trio — brand or script. */
  fonts?: { display?: string; body?: string; utility?: string };
  brand?: BrandKit;
  /** rtl mirrors the grid; type alignment follows the writing direction. */
  direction?: TextDirection;
  motion: {
    personality: MotionPersonality;
    /** Scales every stagger/duration. 0.85–1.25. */
    tempo: number;
  };
  /** Flip block/accent emphasis for variety inside one carousel. */
  invert?: boolean;
}

/** A theme with archetype defaults already merged in. Templates receive this. */
export interface ResolvedTheme {
  name: string;
  archetype: Archetype;
  palette: Palette;
  motion: Theme['motion'];
  invert: boolean;
  direction: TextDirection;
  wordmark?: string;
}

/**
 * `statement` strips a slide back to one line of type at poster scale. A set
 * where every slide is equally dense reads as a stack of cards; one slide that
 * breathes is what makes the others look deliberate.
 */
export type SlideDensity = 'full' | 'statement';

export interface Slide {
  index: number;
  beat: string;
  role: TemplateRole;
  /** Plain-text spine of the slide. May contain **emphasis**. */
  copy: string;
  /** Structured per-role content. See references/templates.md. */
  props?: Record<string, any>;
  /** Flip this slide to the negative of the run's palette. 1–2 per carousel. */
  invert?: boolean;
  density?: SlideDensity;
  /** Pacing multiplier on top of the theme tempo. 0.8–1.25. */
  tempoScale?: number;
  /** Written by the gate — what the reader just swiped away from, and to. */
  prevRole?: TemplateRole | null;
  nextRole?: TemplateRole | null;
  durationInFrames?: number;
  durationSeconds?: number;
  wordCount?: number;
}

export interface RunPlan {
  runId: string;
  arcName: string;
  preset?: ExportPreset;
  slideCount: number;
  theme: Theme;
  slides: Slide[];
  resolution?: { width: number; height: number; fps: number };
}

export interface SlideProps {
  slide: Slide;
  theme: ResolvedTheme;
  totalSlides: number;
}
