import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, drawIn, popIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Body, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { displayFont, utilityFont } from '../theme/resolveTheme';
import { GRID, ux, uy, S, TRACKING } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * STEP — a top band states position in the sequence, the step numeral sits in an
 * accent square that overhangs the band's bottom edge, and the instruction runs
 * beneath on the open field. A segmented track shows completed steps.
 * Cut: horizontal at row 3.4, broken by the overhanging numeral.
 */
export const StepTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const step: number = p.step ?? Math.max(1, slide.index - 1);
  const total: number = p.total ?? Math.max(1, totalSlides - 2);
  const headline: string = p.headline ?? slide.copy.split(/[.!?]/)[0];
  const body: string | undefined = p.body;

  const BAND = 3.4;

  return (
    <Canvas theme={theme}>
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={-1}
        r={-1}
        cs={14}
        rs={BAND + 1}
        color={theme.palette.block}
        from="down"
        beat={0}
      />

      <Region c={0} r={1.5} cs={12} rs={1.4}>
        <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
          <Label
            text={`Step ${step} of ${total}`}
            theme={theme}
            t={t}
            frame={frame}
            beat={0}
            surface="block"
          />
        </div>
      </Region>

      {/* numeral square overhanging the band edge */}
      <Region c={7.6} r={BAND - 1.5} cs={3.4} rs={3.4}>
        <div
          style={{
            width: ux(2.9),
            height: ux(2.9),
            backgroundColor: theme.palette.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            ...popIn(frame, t.mark(0)),
          }}
        >
          <div
            style={{
              fontFamily: displayFont(theme),
              fontSize: 150,
              lineHeight: 1,
              letterSpacing: TRACKING.numeral,
              fontVariantNumeric: 'lining-nums tabular-nums',
              color: theme.palette.accentInk,
            }}
          >
            {step}
          </div>
        </div>
      </Region>

      <Region c={0} r={BAND + 2.3} cs={12} rs={4.6}>
        <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
          <Display
            text={headline}
            theme={theme}
            t={t}
            frame={frame}
            box={{ width: ux(11) - GRID.margin, height: uy(body ? 3.4 : 5.2), maxLines: 4 }}
            surface="field"
            ladder="displayCompact"
          />
        </div>
      </Region>

      {body ? (
        <Region c={0} r={10.2} cs={12} rs={2.8}>
          <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
            <div
              style={{
                width: 64,
                height: 5,
                backgroundColor: theme.palette.accent,
                marginBottom: S.md,
                ...drawIn(frame, t.mark(1), 'x', t.ease),
              }}
            />
            <Body
              text={body}
              theme={theme}
              t={t}
              frame={frame}
              box={{ width: ux(10) - GRID.margin, height: uy(2), maxLines: 3 }}
              surface="field"
              beat={2}
            />
          </div>
        </Region>
      ) : null}

      {/* segmented progress track */}
      <Region c={0} r={13.4} cs={12} rs={0.5}>
        <div style={{ display: 'flex', gap: 6, marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 10,
                backgroundColor:
                  i < step ? theme.palette.accent : alpha(theme.palette.fieldInk, 0.2),
                ...drawIn(frame, t.mark(i), 'x', t.ease),
              }}
            />
          ))}
        </div>
      </Region>

      <MotifLayer theme={theme} t={t} frame={frame} zone="bottom-left" beat={3} scale={0.62} count={total} />
      <Chrome
        theme={theme}
        t={t}
        frame={frame}
        index={slide.index}
        total={totalSlides}
        label={slide.beat}
      />
    </Canvas>
  );
};
