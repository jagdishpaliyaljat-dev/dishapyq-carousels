import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, fadeUp, popIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Label } from '../primitives/Type';
import { Chrome } from '../primitives/Chrome';
import { bodyFont, bodyWeight, displayFont, displayWeight, utilityFont, utilityWeight } from '../theme/resolveTheme';
import { CANVAS, GRID, S, TRACKING } from '../theme/scale';
import { alpha } from '../theme/contrast';

interface NormalizedOption {
  label: string;
  text: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const normalizeOptions = (raw: unknown): NormalizedOption[] => {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 4).map((item, idx) => {
    if (typeof item === 'string') {
      return { label: OPTION_LETTERS[idx] ?? String(idx + 1), text: item };
    }
    if (item && typeof item === 'object') {
      const obj = item as { label?: string; text?: string };
      return {
        label: obj.label ?? OPTION_LETTERS[idx] ?? String(idx + 1),
        text: obj.text ?? '',
      };
    }
    return { label: OPTION_LETTERS[idx] ?? String(idx + 1), text: String(item ?? '') };
  });
};

/**
 * Template A (Slide 1): MCQ Question Poster.
 * Exam/Topic Badge + Bold Question + 4 Options (A, B, C, D) + Bottom CTA + Brand Footer.
 * Adapts automatically across 4:5 (1080x1350), 1:1 (1080x1080), and 16:9 (1200x675).
 */
export const McqQuestionTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};

  const badge: string = p.badge ?? p.eyebrow ?? slide.beat ?? 'DAILY PYQ';
  const question: string = p.question ?? p.headline ?? slide.copy;
  const options = normalizeOptions(p.options);
  const cta: string = p.cta ?? 'Comment your answer';
  const footer: string = p.footer ?? theme.wordmark ?? '@dishapyq | dishapyq.online';

  const isLandscape = CANVAS.width > CANVAS.height;
  const isCompact = CANVAS.height <= 1080;
  const margin = GRID.margin;
  const contentW = CANVAS.width - margin * 2;

  const optionFontSize = isLandscape ? 23 : isCompact ? 27 : 31;
  const optionPadY = isLandscape ? 12 : isCompact ? 15 : 20;
  const optionPadX = isLandscape ? 18 : 22;
  const badgeFontSize = isLandscape ? 17 : 20;
  const footerFontSize = isLandscape ? 18 : 21;

  const radius = theme.archetype.radius === 999 ? 16 : Math.max(8, theme.archetype.radius);
  const bodyFamily = bodyFont(theme);
  const bodyW = bodyWeight(theme);
  const dispFamily = displayFont(theme);
  const dispW = Math.max(displayWeight(theme), 700);
  const utilFamily = utilityFont(theme);
  const utilW = utilityWeight(theme);

  const renderRichText = (raw: string) =>
    raw.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <span key={i} style={{ color: theme.palette.accent }}>
          {part.slice(2, -2)}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );

  // Grid regions scale cleanly across all 3 presets
  const badgeRow = isLandscape ? 0.9 : 0.85;
  const qRow = isLandscape ? 2.1 : isCompact ? 2.0 : 1.9;
  const qRows = isLandscape ? 4.3 : isCompact ? 4.4 : 4.6;
  const optRow = isLandscape ? 6.8 : isCompact ? 6.7 : 6.8;
  const optRows = isLandscape ? 5.6 : isCompact ? 6.4 : 6.6;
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

      {/* Exam / Topic Badge */}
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
              backgroundColor: theme.palette.accent,
              color: theme.palette.accentInk,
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
          <Label text="PYQ QUIZ" theme={theme} t={t} frame={frame} beat={0} />
        </div>
      </Region>

      {/* Bold Question — generous line-height & padding so Devanagari matras never clip */}
      <Region c={0} r={qRow} cs={12} rs={qRows}>
        <div
          style={{
            paddingInline: margin,
            paddingTop: 10,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            ...fadeUp(frame, t.at(140, 340), t.ease),
          }}
        >
          <div
            style={{
              fontFamily: dispFamily,
              fontWeight: dispW,
              fontSize: isLandscape ? 42 : isCompact ? 48 : 54,
              lineHeight: 1.32,
              color: theme.palette.fieldInk,
              width: '100%',
            }}
          >
            {renderRichText(question)}
          </div>
        </div>
      </Region>

      {/* 4 Options (A, B, C, D) */}
      <Region c={0} r={optRow} cs={12} rs={optRows}>
        <div
          style={{
            paddingInline: margin,
            display: 'grid',
            gridTemplateColumns: isLandscape ? '1fr 1fr' : '1fr',
            gap: isLandscape ? S.sm : isCompact ? 14 : 18,
          }}
        >
          {options.map((opt, idx) => (
            <div
              key={opt.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: S.md,
                backgroundColor: theme.palette.block,
                color: theme.palette.blockInk,
                border: `2px solid ${alpha(theme.palette.fieldInk, 0.16)}`,
                borderRadius: radius,
                padding: `${optionPadY}px ${optionPadX}px`,
                ...fadeUp(frame, t.at(240 + idx * 70, 340), t.ease),
              }}
            >
              <div
                style={{
                  flexShrink: 0,
                  width: isLandscape ? 40 : 48,
                  height: isLandscape ? 40 : 48,
                  borderRadius: 999,
                  backgroundColor: theme.palette.accent,
                  color: theme.palette.accentInk,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: utilFamily,
                  fontWeight: 700,
                  fontSize: isLandscape ? 20 : 24,
                }}
              >
                {opt.label}
              </div>
              <div
                style={{
                  fontFamily: bodyFamily,
                  fontWeight: Math.max(bodyW, 600),
                  fontSize: optionFontSize,
                  lineHeight: 1.32,
                  color: theme.palette.blockInk,
                }}
              >
                {opt.text}
              </div>
            </div>
          ))}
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
            ...popIn(frame, t.at(520, 360)),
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
