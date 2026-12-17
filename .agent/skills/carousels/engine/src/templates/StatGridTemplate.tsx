import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, wipeIn, fadeUp } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Numeral, Label, Display } from '../primitives/Type';
import { Chrome } from '../primitives/Chrome';
import { utilityFont } from '../theme/resolveTheme';
import { GRID, ux, uy, S } from '../theme/scale';
import { alpha } from '../theme/contrast';

interface Stat {
  value: string;
  label: string;
}

/**
 * STAT GRID — a hero cell twice the size of the rest, not four equal boxes. The
 * hero sits on the accent plane; the others are outlined on the field. Cells
 * wipe in along the reading diagonal so the eye is led from hero to detail.
 * Cut: the hero cell's bottom-right corner.
 */
export const StatGridTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const stats: Stat[] = (p.stats ?? []).slice(0, 4);
  const title: string | undefined = p.title;
  const heroIndex: number = Math.min(p.heroIndex ?? 0, Math.max(0, stats.length - 1));

  const hero = stats[heroIndex];
  const rest = stats.filter((_, i) => i !== heroIndex);

  const gap = S.sm;
  const left = GRID.margin;
  const right = GRID.margin;
  const innerW = ux(12) - left - right;
  const heroH = uy(5.2);
  const cellH = uy(3.4);

  return (
    <Canvas theme={theme}>
      {title ? (
        <Region c={0} r={1.2} cs={12} rs={1.6}>
          <div style={{ marginInlineStart: left, marginInlineEnd: right }}>
            <Label text={p.eyebrow ?? slide.beat} theme={theme} t={t} frame={frame} beat={0} />
            <div style={{ height: S.xs }} />
            <Display
              text={title}
              theme={theme}
              t={t}
              frame={frame}
              box={{ width: innerW * 0.82, height: uy(1.3), maxLines: 2 }}
              surface="field"
              ladder="cardTitle"
            />
          </div>
        </Region>
      ) : null}

      {/* hero cell on the accent plane */}
      {hero ? (
        <Region c={0} r={3.9} cs={12} rs={5.4}>
          <div
            style={{
              marginInlineStart: left,
              marginInlineEnd: right,
              height: heroH,
              backgroundColor: theme.palette.accent,
              padding: `${S.md}px ${S.lg}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              overflow: 'hidden',
              ...wipeIn(frame, t.block(0), 'left', t.ease),
            }}
          >
            <Label
              text={hero.label}
              theme={theme}
              t={t}
              frame={frame}
              beat={0}
              surface="accent"
              size={25}
            />
            <Numeral
              value={hero.value}
              theme={theme}
              t={t}
              frame={frame}
              box={{ width: innerW - S.lg * 2, height: heroH - 90, maxLines: 1 }}
              surface="accent"
            />
          </div>
        </Region>
      ) : null}

      {/* remaining cells: outlined, unequal widths so the row is not a grid of clones */}
      <Region c={0} r={9.5} cs={12} rs={3.8}>
        <div style={{ marginInlineStart: left, marginInlineEnd: right, display: 'flex', gap }}>
          {rest.map((s, i) => (
            <div
              key={i}
              style={{
                flex: i === 0 ? 1.35 : 1,
                height: cellH,
                border: `2px solid ${alpha(theme.palette.fieldInk, 0.3)}`,
                padding: S.md,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                overflow: 'hidden',
                ...fadeUp(frame, t.block(i + 1), t.ease, 22),
              }}
            >
              <div
                style={{
                  fontFamily: utilityFont(theme),
                  fontSize: 20,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: theme.palette.quiet,
                }}
              >
                {s.label}
              </div>
              <Numeral
                value={s.value}
                theme={theme}
                t={t}
                frame={frame}
                box={{ width: innerW / 3 - S.md * 2, height: cellH - 74, maxLines: 1 }}
                surface="field"
                ladder="numeralSmall"
                beat={i + 1}
              />
            </div>
          ))}
        </div>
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
