import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Numeral, Body, Label, Display } from '../primitives/Type';
import { TickScale, RingGauge, MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { accentText } from '../theme/resolveTheme';
import { statLayout, edgePad, fitBox } from '../theme/layout';
import { GRID, ux, uy, S } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * STAT — the number is the poster. An oversized numeral on the field, a gauge
 * that grows to the measured value, and a plane carrying the label and the
 * so-what.
 *
 * The gauge follows the Cut: a horizontal bar under a bottom band, a standing
 * column beside a side plane, a ring inside a curved cut. A ring is not
 * decoration there — a curved composition has no straight edge for a bar to
 * align to.
 */
export const StatTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const value: string = p.value ?? (slide.copy.match(/[\d.,]+\s*\S*/)?.[0] ?? slide.copy);
  const label: string = p.label ?? slide.copy;
  const body: string | undefined = p.body;
  const eyebrow: string = p.eyebrow ?? slide.beat;
  /** 0–1: how full the gauge reads. Defaults to a strong-but-not-full 0.72. */
  const fill: number = typeof p.fill === 'number' ? Math.min(1, Math.max(0.12, p.fill)) : 0.72;

  const L = statLayout(theme.archetype.cut, theme.archetype.cutRatio);
  const track = alpha(theme.palette.fieldInk, 0.16);

  return (
    <Canvas theme={theme}>
      <Block
        theme={theme}
        t={t}
        frame={frame}
        {...L.plane}
        color={theme.palette.block}
        from={L.from}
        style={L.planeStyle}
        beat={0}
      />

      <Region {...L.eyebrow}>
        <div style={edgePad(L.eyebrow)}>
          <Label text={eyebrow} theme={theme} t={t} frame={frame} beat={0} />
        </div>
      </Region>

      <Region {...L.numeral}>
        <div style={edgePad(L.numeral)}>
          <Numeral
            value={value}
            theme={theme}
            t={t}
            frame={frame}
            box={fitBox(L.numeral, 1)}
            surface="field"
            color={accentText(theme, 'field')}
          />
        </div>
      </Region>

      {/* the measurement, drawn the way this Cut wants it drawn */}
      <Region {...L.gaugeRect}>
        {L.gauge === 'bar-h' ? (
          <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
            <div style={{ height: 26, backgroundColor: track, position: 'relative', overflow: 'hidden' }}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${fill * 100}%`,
                  backgroundColor: theme.palette.accent,
                  ...drawIn(frame, t.at(340, 900), 'x', t.ease),
                }}
              />
            </div>
            <div style={{ height: S.sm }} />
            <TickScale
              theme={theme}
              t={t}
              frame={frame}
              beat={2}
              width={ux(L.gaugeRect.cs) - GRID.margin * 2}
              count={18}
              height={16}
            />
          </div>
        ) : L.gauge === 'bar-v' ? (
          <div style={{ marginInlineStart: GRID.margin, height: uy(L.gaugeRect.rs), display: 'flex', alignItems: 'flex-end' }}>
            <div
              style={{
                width: 44,
                height: '100%',
                backgroundColor: track,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: `${fill * 100}%`,
                  backgroundColor: theme.palette.accent,
                  ...drawIn(frame, t.at(340, 900), 'y', t.ease, 'bottom center'),
                }}
              />
            </div>
            <div style={{ width: S.sm }} />
            <TickScale
              theme={theme}
              t={t}
              frame={frame}
              beat={2}
              width={uy(L.gaugeRect.rs)}
              count={14}
              height={14}
              vertical
            />
          </div>
        ) : (
          <RingGauge
            theme={theme}
            t={t}
            frame={frame}
            beat={2}
            size={Math.min(ux(L.gaugeRect.cs), uy(L.gaugeRect.rs))}
            fill={fill}
            color={theme.palette.accent}
            trackColor={track}
          />
        )}
      </Region>

      <Region {...L.label}>
        <div
          style={{
            marginInlineStart: L.labelInset || GRID.margin,
            marginInlineEnd: L.labelInset || GRID.margin,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: L.labelSurface === 'block' && L.label.rs > 6 ? 'center' : 'flex-start',
          }}
        >
          <Display
            text={label}
            theme={theme}
            t={t}
            frame={frame}
            box={{
              width: ux(L.label.cs) - (L.labelInset || GRID.margin) * 2,
              height: uy(body ? L.label.rs * 0.5 : L.label.rs * 0.78),
              maxLines: L.label.rs > 6 ? 5 : 2,
            }}
            surface={L.labelSurface}
            ladder="cardTitle"
            align="left"
          />
          {body ? (
            <>
              <div style={{ height: S.sm }} />
              <Body
                text={body}
                theme={theme}
                t={t}
                frame={frame}
                box={{
                  width: ux(L.label.cs) - (L.labelInset || GRID.margin) * 2 - 12,
                  height: uy(L.label.rs > 6 ? 3.2 : 1.9),
                  maxLines: L.label.rs > 6 ? 5 : 3,
                }}
                surface={L.labelSurface}
                ladder="bodyCompact"
                beat={2}
              />
            </>
          ) : null}
        </div>
      </Region>

      <MotifLayer theme={theme} t={t} frame={frame} zone={L.motif} on={L.motifOn} beat={3} scale={0.8} />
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
