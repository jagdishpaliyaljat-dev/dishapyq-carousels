import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, fadeUp, popIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Display, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { bodyFont, bodyWeight, utilityFont, utilityWeight } from '../theme/resolveTheme';
import { CANVAS, GRID, S, TRACKING, uy } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * Template A (Slide 2): MCQ Answer & Explanation.
 * Badge + Highlighted Correct Answer + Short Explanation + Bottom CTA + Brand Footer.
 */
export const McqAnswerTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};

  const badge: string = p.badge ?? p.eyebrow ?? slide.beat ?? 'ANSWER & EXPLANATION';
  const correctOption: string = p.correctOption ?? '';
  const answerText: string = p.answerText ?? p.headline ?? slide.copy;
  const explanation: string = p.explanation ?? p.body ?? '';
  const cta: string = p.cta ?? 'Save & Follow for Daily PYQs';
  const footer: string = p.footer ?? theme.wordmark ?? '@dishapyq | dishapyq.online';

  const isLandscape = CANVAS.width > CANVAS.height;
  const isCompact = CANVAS.height <= 1080;
  const margin = GRID.margin;
  const contentW = CANVAS.width - margin * 2;

  const badgeFontSize = isLandscape ? 17 : 20;
  const expFontSize = isLandscape ? 25 : isCompact ? 29 : 33;
  const footerFontSize = isLandscape ? 18 : 21;
  const radius = theme.archetype.radius === 999 ? 18 : Math.max(8, theme.archetype.radius);

  const bodyFamily = bodyFont(theme);
  const bodyW = bodyWeight(theme);
  const utilFamily = utilityFont(theme);
  const utilW = utilityWeight(theme);

  const badgeRow = isLandscape ? 0.9 : 0.85;
  const ansRow = isLandscape ? 2.2 : 2.1;
  const ansRows = isLandscape ? 4.0 : isCompact ? 3.8 : 3.9;
  const expRow = isLandscape ? 6.8 : 6.5;
  const expRows = isLandscape ? 5.6 : isCompact ? 6.4 : 6.6;
  const footerRow = isLandscape ? 13.0 : 13.7;

  return (
    <Canvas theme={theme}>
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: isLandscape ? 10 : 14,
          backgroundColor: theme.palette.accent,
        }}
      />

      {/* Badge */}
      <Region c={0} r={badgeRow} cs={12} rs={1.1}>
        <div
          style={{
            paddingInline: margin,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            ...fadeUp(frame, t.at(80, 320), t.ease),
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: theme.palette.block,
              color: theme.palette.blockInk,
              padding: `${isLandscape ? 8 : 10}px ${isLandscape ? 18 : 22}px`,
              borderRadius: 999,
              fontFamily: utilFamily,
              fontWeight: 700,
              fontSize: badgeFontSize,
              letterSpacing: TRACKING.label,
              textTransform: 'uppercase',
            }}
          >
            {badge}
          </div>
          <Label text="SOLUTION" theme={theme} t={t} frame={frame} beat={0} />
        </div>
      </Region>

      {/* Correct Answer Card */}
      <Region c={0} r={ansRow} cs={12} rs={ansRows}>
        <div
          style={{
            paddingInline: margin,
            height: '100%',
          }}
        >
          <div
            style={{
              height: '100%',
              backgroundColor: theme.palette.accent,
              color: theme.palette.accentInk,
              borderRadius: radius,
              padding: `${isLandscape ? 18 : 28}px ${isLandscape ? 26 : 34}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: isLandscape ? 8 : 14,
              ...popIn(frame, t.at(160, 360)),
            }}
          >
            <div
              style={{
                fontFamily: utilFamily,
                fontWeight: 700,
                fontSize: isLandscape ? 18 : 22,
                letterSpacing: TRACKING.label,
                textTransform: 'uppercase',
                opacity: 0.92,
              }}
            >
              {correctOption ? `✓ CORRECT ANSWER: ${correctOption}` : '✓ CORRECT ANSWER'}
            </div>
            <Display
              text={answerText}
              theme={theme}
              t={t}
              frame={frame}
              box={{
                width: contentW - (isLandscape ? 52 : 68),
                height: uy(ansRows) - (isLandscape ? 64 : 96),
                maxLines: isLandscape ? 2 : 3,
              }}
              ladder="display"
              surface="accent"
              beat={1}
            />
          </div>
        </div>
      </Region>

      {/* Short Explanation */}
      <Region c={0} r={expRow} cs={12} rs={expRows}>
        <div
          style={{
            paddingInline: margin,
            height: '100%',
          }}
        >
          <div
            style={{
              height: '100%',
              backgroundColor: theme.palette.block,
              color: theme.palette.blockInk,
              border: `2px solid ${alpha(theme.palette.fieldInk, 0.14)}`,
              borderRadius: radius,
              padding: `${isLandscape ? 20 : 30}px ${isLandscape ? 26 : 34}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: isLandscape ? 10 : 16,
              ...fadeUp(frame, t.at(300, 360), t.ease),
            }}
          >
            <div
              style={{
                fontFamily: utilFamily,
                fontWeight: 700,
                fontSize: isLandscape ? 17 : 20,
                letterSpacing: TRACKING.label,
                textTransform: 'uppercase',
                color: theme.palette.accent,
              }}
            >
              EXPLANATION
            </div>
            <div
              style={{
                fontFamily: bodyFamily,
                fontWeight: bodyW,
                fontSize: expFontSize,
                lineHeight: 1.48,
                color: theme.palette.blockInk,
              }}
            >
              {explanation}
            </div>
          </div>
        </div>
      </Region>

      {/* Bottom CTA + Brand Footer */}
      <Region c={0} r={footerRow} cs={12} rs={1.2}>
        <div
          style={{
            paddingInline: margin,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: `2px solid ${alpha(theme.palette.fieldInk, 0.15)}`,
            paddingTop: isLandscape ? 10 : 14,
            ...popIn(frame, t.at(480, 360)),
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontFamily: utilFamily,
              fontWeight: 700,
              fontSize: footerFontSize,
              color: theme.palette.fieldInk,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: theme.palette.accent,
              }}
            />
            {cta}
          </div>
          <div
            style={{
              fontFamily: utilFamily,
              fontWeight: utilW,
              fontSize: footerFontSize - 1,
              color: alpha(theme.palette.fieldInk, 0.78),
            }}
          >
            {footer}
          </div>
        </div>
      </Region>

      <MotifLayer theme={theme} t={t} frame={frame} zone="bottom-right" on="field" />
      <Chrome
        theme={theme}
        t={t}
        frame={frame}
        index={slide.index}
        total={totalSlides}
        label={slide.beat}
        surface="field"
      />
    </Canvas>
  );
};
