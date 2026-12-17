import React from 'react';
import { Composition } from 'remotion';
import { SlideComposition } from './compositions/SlideComposition';
import { Slide, Theme, ExportPreset } from './types';
import { CANVAS, setCanvasPreset } from './theme/scale';

const sampleTheme: Theme = {
  name: 'Instrument — sample',
  archetype: 'instrument',
  motion: { personality: 'snappy', tempo: 1 },
};

const sampleSlide: Slide = {
  index: 1,
  beat: 'Hook',
  role: 'hook',
  copy: 'Ship where the customer actually works',
  props: {
    headline: 'Ship where the customer **actually** works',
    kicker: 'Forward deployed engineering, in six slides.',
    eyebrow: 'Field note 01',
  },
  durationInFrames: 105,
};

/**
 * One composition for the whole system. Per-slide duration arrives pre-resolved
 * in inputProps, so nothing is guessed at render time.
 */
export const Root: React.FC = () => (
  <Composition
    id="slide"
    component={SlideComposition}
    durationInFrames={105}
    fps={CANVAS.fps}
    width={CANVAS.width}
    height={CANVAS.height}
    defaultProps={{
      slide: sampleSlide,
      theme: sampleTheme,
      totalSlides: 6,
      preset: 'ig-portrait' as ExportPreset,
    }}
    calculateMetadata={({ props }) => {
      const dims = setCanvasPreset(props.preset ?? 'ig-portrait');
      return {
        durationInFrames: props.slide?.durationInFrames ?? 105,
        width: dims.width,
        height: dims.height,
        fps: dims.fps,
      };
    }}
  />
);
