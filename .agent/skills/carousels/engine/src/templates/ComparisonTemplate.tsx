import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, fadeUp, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Label } from '../primitives/Type';
import { Chrome } from '../primitives/Chrome';
import { utilityFont, bodyFont } from '../theme/resolveTheme';
import { GRID, ux, uy, S } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * COMPARISON — two panels of deliberately unequal weight. The favoured side is
 * taller, sits on the accent plane and starts higher; the other is a hairline
 * outline on the bare field. The asymmetry *is* the argument — a symmetric
 * two-up would say the options are equivalent.
 * Cut: vertical at column 5.9.
 */
export const ComparisonTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const leftTitle: string = p.leftTitle ?? 'Without';
  const rightTitle: string = p.rightTitle ?? 'With';
  const left: string[] = p.left ?? [];
  const right: string[] = p.right ?? [];
  const headline: string | undefined = p.headline;

  const items = (list: string[], surface: 'field' | 'accent', beat: number, mark: string) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: S.md }}>
      {list.slice(0, 4).map((item, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            ...fadeUp(frame, t.detail(beat + i), t.ease, 14),
          }}
        >
          <div
            style={{
              fontFamily: utilityFont(theme),
              fontSize: 26,
              lineHeight: 1.3,
              flexShrink: 0,
              color:
                surface === 'field'
                  ? alpha(theme.palette.fieldInk, 0.55)
                  : theme.palette.accentInk,
            }}
          >
            {mark}
          </div>
          <div
            style={{
              fontFamily: bodyFont(theme),
              fontSize: 31,
              lineHeight: 1.32,
              color:
                surface === 'field'
                  ? alpha(theme.palette.fieldInk, 0.78)
                  : theme.palette.accentInk,
            }}
          >
            {item}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <Canvas theme={theme}>
      {headline ? (
        <Region c={0} r={1.1} cs={12} rs={2}>
          <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
            <Display
              text={headline}
              theme={theme}
              t={t}
              frame={frame}
              box={{ width: ux(10) - GRID.margin, height: uy(1.8), maxLines: 2 }}
              surface="field"
              ladder="cardTitle"
            />
          </div>
        </Region>
      ) : null}

      {/* left: outline panel on the field, shorter, sitting lower */}
      <Region c={0} r={4} cs={5.7} rs={8.5}>
        <div
          style={{
            marginInlineStart: GRID.margin,
            height: '100%',
            border: `2px solid ${alpha(theme.palette.fieldInk, 0.28)}`,
            padding: S.lg,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            ...fadeUp(frame, t.block(1), t.ease, 24),
          }}
        >
          <Label
            text={leftTitle}
            theme={theme}
            t={t}
            frame={frame}
            beat={0}
            color={alpha(theme.palette.fieldInk, 0.6)}
          />
          <div style={{ height: S.md }} />
          {items(left, 'field', 1, '×')}
        </div>
      </Region>

      {/* right: accent plane, taller, bleeding off the right edge */}
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={6.1}
        r={3.1}
        cs={6.9}
        rs={9.8}
        color={theme.palette.accent}
        from="right"
        beat={0}
      />
      <Region c={6.1} r={3.1} cs={5.9} rs={9.8}>
        <div
          style={{
            padding: S.lg,
            paddingRight: GRID.margin,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Label text={rightTitle} theme={theme} t={t} frame={frame} beat={1} surface="accent" />
          <div style={{ height: S.md }} />
          {items(right, 'accent', 2, '✓')}
        </div>
      </Region>

      {/* the Cut, drawn as a full-height hairline between the panels */}
      <Region c={5.85} r={2.4} cs={0.3} rs={11}>
        <div
          style={{
            width: 3,
            height: '100%',
            backgroundColor: alpha(theme.palette.fieldInk, 0.3),
            ...drawIn(frame, t.mark(0), 'y', t.ease, 'top center'),
          }}
        />
      </Region>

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
