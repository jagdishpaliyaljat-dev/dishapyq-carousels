import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { SlideProps } from '../types';
import { timeline, ambient, popIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Body, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { utilityFont, utilityWeight } from '../theme/resolveTheme';
import { ctaLayout, asStatement, edgePad, fitBox } from '../theme/layout';
import { S, TRACKING } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * CTA — the ask on the field, the accent plane below or beside it, and the
 * action chip straddling the edge between them so the eye is pulled across the
 * Cut. Plane placement comes from the archetype, like every other role.
 *
 * The chip's ring pulses on exactly one sine period across the clip, so the
 * autoplay loop seam is invisible and the final frame is a clean poster.
 */
export const CTATemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const headline: string = p.headline ?? slide.copy;
  const action: string | undefined = p.action;
  const statement = slide.density === 'statement';
  const note: string | undefined = statement ? undefined : p.note;

  const base = ctaLayout(theme.archetype.cut, theme.archetype.cutRatio);
  const shifted = statement ? asStatement(base, theme.archetype.cut) : base;
  // the chip straddles the plane's leading edge, so it has to follow the plane
  const L = statement
    ? { ...shifted, chip: { c: shifted.chip.c, r: shifted.plane.r - 0.62 } }
    : shifted;
  // the headline sits on the plane when the plane owns a whole side
  const headSurface = L.head.c > 1 ? 'accent' : 'field';
  const ring = 5 + ambient(frame, durationInFrames, 4);

  return (
    <Canvas theme={theme}>
      <Block
        theme={theme}
        t={t}
        frame={frame}
        {...L.plane}
        color={theme.palette.accent}
        from={L.from}
        reveal={L.reveal}
        style={L.planeStyle}
        beat={0}
      />

      <Region {...L.eyebrow}>
        <div style={{ ...edgePad(L.eyebrow), textAlign: L.headAlign }}>
          <Label text={p.eyebrow ?? slide.beat} theme={theme} t={t} frame={frame} beat={0} />
        </div>
      </Region>

      <Region {...L.head}>
        <div
          style={{
            ...edgePad(L.head),
            display: 'flex',
            justifyContent: L.headAlign === 'center' ? 'center' : 'flex-start',
          }}
        >
          <Display
            text={headline}
            theme={theme}
            t={t}
            frame={frame}
            box={fitBox(L.head, statement ? 3 : L.headLines)}
            ladder={statement ? 'statement' : 'display'}
            surface={headSurface}
            align={L.headAlign}
          />
        </div>
      </Region>

      {/* action chip straddling the Cut */}
      {action ? (
        <Region c={L.chip.c} r={L.chip.r} cs={10} rs={1.6}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: S.md,
              backgroundColor: theme.palette.block,
              padding: `${S.md}px ${S.lg}px`,
              borderRadius: theme.archetype.radius === 999 ? 999 : theme.archetype.radius,
              boxShadow: `0 0 0 ${ring}px ${alpha(theme.palette.accent, 0.45)}`,
              ...popIn(frame, t.at(520, 420)),
            }}
          >
            <div
              style={{
                fontFamily: utilityFont(theme),
                fontWeight: utilityWeight(theme),
                fontSize: 34,
                letterSpacing: TRACKING.label,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                color: theme.palette.blockInk,
              }}
            >
              {action}
            </div>
            <div
              style={{
                width: 34,
                height: 4,
                backgroundColor: theme.palette.accent,
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  right: -2,
                  top: -7,
                  width: 18,
                  height: 18,
                  borderTop: `4px solid ${theme.palette.accent}`,
                  borderRight: `4px solid ${theme.palette.accent}`,
                  transform: 'rotate(45deg)',
                }}
              />
            </div>
          </div>
        </Region>
      ) : null}

      {note ? (
        <Region {...L.note}>
          <div
            style={{
              ...edgePad(L.note),
              display: 'flex',
              justifyContent: L.noteAlign === 'center' ? 'center' : 'flex-start',
            }}
          >
            <Body
              text={note}
              theme={theme}
              t={t}
              frame={frame}
              box={fitBox(L.note, 3)}
              surface={L.noteSurface}
              align={L.noteAlign}
              beat={3}
            />
          </div>
        </Region>
      ) : null}

      <MotifLayer theme={theme} t={t} frame={frame} zone={L.motif} beat={2} scale={0.8} />
      <Chrome
        theme={theme}
        t={t}
        frame={frame}
        index={slide.index}
        total={totalSlides}
        label={slide.beat}
        surface={L.chrome}
        ticksSurface={L.chromeTicks}
      />
    </Canvas>
  );
};
