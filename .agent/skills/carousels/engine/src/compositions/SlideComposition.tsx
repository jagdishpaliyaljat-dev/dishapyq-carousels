import React from 'react';
import { Slide, Theme, TemplateRole, SlideProps, ExportPreset } from '../types';
import { resolveTheme } from '../theme/resolveTheme';
import { setCanvasPreset } from '../theme/scale';
import {
  HookTemplate,
  ContextTemplate,
  InsightTemplate,
  ListicleItemTemplate,
  StatTemplate,
  QuoteTemplate,
  BeforeAfterTemplate,
  StepTemplate,
  CTATemplate,
  ComparisonTemplate,
  TestimonialTemplate,
  StatGridTemplate,
  TimelineTemplate,
  SpotlightTemplate,
  McqQuestionTemplate,
  McqAnswerTemplate,
} from '../templates';

/** role -> component. Exhaustive over TemplateRole; TS fails the build if a role is missed. */
const registry: Record<TemplateRole, React.FC<SlideProps>> = {
  hook: HookTemplate,
  context: ContextTemplate,
  insight: InsightTemplate,
  'listicle-item': ListicleItemTemplate,
  stat: StatTemplate,
  quote: QuoteTemplate,
  'before-after': BeforeAfterTemplate,
  step: StepTemplate,
  cta: CTATemplate,
  comparison: ComparisonTemplate,
  testimonial: TestimonialTemplate,
  'stat-grid': StatGridTemplate,
  timeline: TimelineTemplate,
  spotlight: SpotlightTemplate,
  'mcq-question': McqQuestionTemplate,
  'mcq-answer': McqAnswerTemplate,
};

/**
 * Composition entry point. Takes the raw planner JSON (slide + theme), resolves
 * the theme against its archetype, and hands off to the role's template.
 */
export const SlideComposition: React.FC<{
  slide: Slide;
  theme: Theme;
  totalSlides: number;
  preset?: ExportPreset;
}> = ({ slide, theme, totalSlides, preset }) => {
  setCanvasPreset(preset ?? 'ig-portrait');
  const base = resolveTheme(theme, slide.invert);
  // per-slide pacing rides on the run tempo: the hook can snap while the insight
  // two slides later dwells, without the theme changing underneath them
  const resolved =
    slide.tempoScale && slide.tempoScale !== 1
      ? { ...base, motion: { ...base.motion, tempo: base.motion.tempo * slide.tempoScale } }
      : base;
  const Template = registry[slide.role];

  if (!Template) {
    throw new Error(
      `Unknown template role "${slide.role}". Valid roles: ${Object.keys(registry).join(', ')}`
    );
  }

  return <Template slide={slide} theme={resolved} totalSlides={totalSlides} />;
};
