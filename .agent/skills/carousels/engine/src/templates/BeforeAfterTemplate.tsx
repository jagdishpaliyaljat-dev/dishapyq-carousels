import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, fadeUp, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Label, Body, Display } from '../primitives/Type';
import { Chrome } from '../primitives/Chrome';
import { utilityFont, bodyFont, accentText } from '../theme/resolveTheme';
import { GRID, ux, uy, S } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * BEFORE / AFTER — the only horizontally split composition. The 'before' half
 * stays on the bare field in quiet ink; the 'after' half is a full-bleed block
 * plane, so the transformation is carried by the material change, not by a
 * colour swap on identical cards. An accent rule wipes across the seam.
 * Cut: horizontal, deliberately off-centre at row 7.2.
 */
export const BeforeAfterTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const beforeLabel: string = p.beforeLabel ?? 'Before';
  const afterLabel: string = p.afterLabel ?? 'After';
  const before: string[] = p.before ?? [];
  const after: string[] = p.after ?? [];
  const headline: string | undefined = p.headline;

  const CUT = 7.2;

  const list = (items: string[], surface: 'field' | 'block', beat: number, muted: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: S.sm }}>
      {items.slice(0, 4).map((item, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: S.sm,
            ...fadeUp(frame, t.detail(beat + i), t.ease, 14),
          }}
        >
          <div
            style={{
              fontFamily: utilityFont(theme),
              fontSize: 26,
              lineHeight: 1.2,
              color: muted
                ? alpha(surface === 'field' ? theme.palette.fieldInk : theme.palette.blockInk, 0.5)
                : accentText(theme, surface, 'body'),
              width: 26,
              flexShrink: 0,
            }}
          >
            {muted ? '—' : '+'}
          </div>
          <div
            style={{
              fontFamily: bodyFont(theme),
              fontSize: 34,
              lineHeight: 1.32,
              color: muted
                ? alpha(surface === 'field' ? theme.palette.fieldInk : theme.palette.blockInk, 0.72)
                : surface === 'field'
                ? theme.palette.fieldInk
                : theme.palette.blockInk,
              textDecoration: muted ? 'line-through' : undefined,
              textDecorationColor: muted ? alpha(theme.palette.quiet, 0.6) : undefined,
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
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={-1}
        r={CUT}
        cs={14}
        rs={16 - CUT + 1}
        color={theme.palette.block}
        from="up"
        beat={0}
      />

      {/* accent rule sitting exactly on the seam */}
      <Region c={0} r={CUT - 0.12} cs={12} rs={0.3}>
        <div
          style={{
            height: 10,
            width: '100%',
            backgroundColor: theme.palette.accent,
            ...drawIn(frame, t.mark(0), 'x', t.ease),
          }}
        />
      </Region>

      <Region c={0} r={0.9} cs={12} rs={CUT - 1.1}>
        <div
          style={{
            marginInlineStart: GRID.margin,
            marginInlineEnd: GRID.margin,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            paddingBottom: S.lg,
          }}
        >
          {headline ? (
            <>
              <Display
                text={headline}
                theme={theme}
                t={t}
                frame={frame}
                box={{ width: ux(9) - GRID.margin, height: uy(1.7), maxLines: 2 }}
                surface="field"
                ladder="cardTitle"
              />
              <div style={{ height: S.md }} />
            </>
          ) : null}
          <Label text={beforeLabel} theme={theme} t={t} frame={frame} beat={0} />
          <div style={{ height: S.md }} />
          {list(before, 'field', 1, true)}
        </div>
      </Region>

      <Region c={0} r={CUT + 0.4} cs={12} rs={16 - CUT - 1.9}>
        <div
          style={{
            marginInlineStart: GRID.margin,
            marginInlineEnd: GRID.margin,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Label
            text={afterLabel}
            theme={theme}
            t={t}
            frame={frame}
            beat={2}
            surface="block"
            color={accentText(theme, 'block', 'body')}
          />
          <div style={{ height: S.md }} />
          {list(after, 'block', 3, false)}
        </div>
      </Region>

      <Chrome
        theme={theme}
        t={t}
        frame={frame}
        index={slide.index}
        total={totalSlides}
        label={slide.beat}
        surface="block"
      />
    </Canvas>
  );
};
