import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, riseIn, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Body, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { displayFont, accentText } from '../theme/resolveTheme';
import { GRID, ux, uy, S, TRACKING } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * LISTICLE ITEM — the index numeral *is* the composition: set at 340px, bleeding
 * off the left edge in accent, with the item text keyed to its right flank.
 * A track along the bottom shows position within the list.
 * Cut: the numeral's own right edge.
 */
export const ListicleItemTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const idx: number = p.index ?? Math.max(1, slide.index - 1);
  const total: number = p.total ?? Math.max(1, totalSlides - 2);
  const headline: string = p.headline ?? slide.copy.split(/[.!?]/)[0];
  const body: string | undefined = p.body;

  const numeral = String(idx).padStart(2, '0');

  return (
    <Canvas theme={theme}>
      {/* quiet plane behind the text column, bleeding right */}
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={4.1}
        r={2.4}
        cs={9}
        rs={9.6}
        color={theme.palette.block}
        from="right"
        beat={0}
      />

      {/* the numeral, half off-canvas */}
      <Region c={-0.8} r={2.9} cs={6} rs={5}>
        <div
          style={{
            fontFamily: displayFont(theme),
            fontSize: 340,
            lineHeight: 0.82,
            letterSpacing: TRACKING.numeral,
            fontVariantNumeric: 'lining-nums tabular-nums',
            color: accentText(theme, 'field'),
            ...riseIn(frame, t.type(0), t.ease, 120),
          }}
        >
          {numeral}
        </div>
      </Region>

      <Region c={4.1} r={2.4} cs={7.9} rs={9.6}>
        <div
          style={{
            height: '100%',
            padding: `${S.xl}px ${GRID.margin}px ${S.xl}px ${S.xl}px`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Label
            text={`${idx} of ${total}`}
            theme={theme}
            t={t}
            frame={frame}
            beat={0}
            surface="block"
          />
          <div style={{ height: S.md }} />
          <Display
            text={headline}
            theme={theme}
            t={t}
            frame={frame}
            box={{ width: ux(7.9) - GRID.margin - S.xl, height: uy(body ? 4 : 6.4), maxLines: 4 }}
            surface="block"
            ladder="displayCompact"
            align="left"
          />
          {body ? (
            <>
              <div style={{ height: S.md }} />
              <Body
                text={body}
                theme={theme}
                t={t}
                frame={frame}
                box={{ width: ux(7.9) - GRID.margin - S.xl, height: uy(3), maxLines: 4 }}
                surface="block"
                ladder="bodyCompact"
                beat={2}
              />
            </>
          ) : null}
        </div>
      </Region>

      {/* position track */}
      <Region c={0} r={13.2} cs={12} rs={0.6}>
        <div style={{ display: 'flex', gap: 8, marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 8,
                backgroundColor:
                  i < idx ? theme.palette.accent : alpha(theme.palette.fieldInk, 0.22),
                ...drawIn(frame, t.mark(i), 'x', t.ease),
              }}
            />
          ))}
        </div>
      </Region>

      <MotifLayer theme={theme} t={t} frame={frame} zone="top-right" beat={3} scale={0.7} count={total} />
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
