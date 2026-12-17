import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, fadeUp } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Label, Body } from '../primitives/Type';
import { MotifLayer, QuoteMark } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { GRID, ux, uy, S } from '../theme/scale';

/**
 * QUOTE — the quote mark is a drawn graphic, not punctuation: two tapered bars
 * at 190px in the top-left gutter. The quote sits on a block plane pushed right
 * and down, and the attribution rides an accent chip straddling the plane's
 * bottom edge. Cut: the plane's left edge.
 */
export const QuoteTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const quote: string = p.quote ?? slide.copy;
  const attribution: string | undefined = p.attribution;
  const role: string | undefined = p.role;
  // a statement quote drops the speaker's title and sets the line on the open
  // field — no plane, so the words are the whole composition
  const statement = slide.density === 'statement';

  const plane = statement
    ? { c: -1, r: 2.4, cs: 14, rs: 10.2 }
    : { c: 2.1, r: 3.1, cs: 10.9, rs: 8.6 };

  return (
    <Canvas theme={theme}>
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={plane.c}
        r={plane.r}
        cs={plane.cs}
        rs={plane.rs}
        color={theme.palette.block}
        from="right"
        beat={0}
      />

      {/* the mark — drawn, oversized, half-bled off the top-left */}
      <Region c={0.35} r={0.9} cs={5} rs={3}>
        <QuoteMark theme={theme} t={t} frame={frame} beat={0} size={190} />
      </Region>

      <Region c={plane.c} r={plane.r} cs={plane.cs} rs={plane.rs}>
        <div
          style={{
            height: '100%',
            padding: statement
              ? `${S.xl}px ${GRID.margin}px ${S.xxl}px ${GRID.margin + 90}px`
              : `${S.xl}px ${GRID.margin}px ${S.xxl}px ${S.lg}px`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Display
            text={quote}
            theme={theme}
            t={t}
            frame={frame}
            box={{
              width: statement
                ? ux(plane.cs) - GRID.margin * 2 - 90
                : ux(plane.cs) - GRID.margin - S.lg,
              height: uy(plane.rs) - S.xl - S.xxl,
              maxLines: statement ? 4 : 6,
            }}
            surface="block"
            ladder={statement ? 'display' : 'displayCompact'}
            align="left"
            group={statement ? 1 : 2}
          />
        </div>
      </Region>

      {/* attribution chip straddling the plane's bottom edge */}
      {attribution ? (
        <Region c={statement ? 0.8 : plane.c - 1.1} r={plane.r + plane.rs - 0.7} cs={8} rs={1.5}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: S.sm,
              backgroundColor: theme.palette.accent,
              padding: `${S.sm}px ${S.lg}px`,
              ...fadeUp(frame, t.detail(2), t.ease, 14),
            }}
          >
            <Label
              text={attribution}
              theme={theme}
              t={t}
              frame={frame}
              beat={2}
              surface="accent"
              size={23}
            />
            {role && !statement ? (
              <div style={{ opacity: 0.72 }}>
                <Label
                  text={role}
                  theme={theme}
                  t={t}
                  frame={frame}
                  beat={3}
                  surface="accent"
                  size={19}
                />
              </div>
            ) : null}
          </div>
        </Region>
      ) : null}

      <MotifLayer theme={theme} t={t} frame={frame} zone="bottom-left" beat={3} scale={0.7} />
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
