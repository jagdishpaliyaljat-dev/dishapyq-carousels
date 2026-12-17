import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, drawIn, fadeUp } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Label, Body } from '../primitives/Type';
import { ImagePlane } from '../primitives/ImagePlane';
import { Bracket } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { utilityFont, bodyFont, accentText } from '../theme/resolveTheme';
import { GRID, ux, uy, S } from '../theme/scale';

/**
 * SPOTLIGHT — an annotated plate. The subject sits on a bracketed block plane;
 * numbered callouts are pinned outside it and connected inward with drawn
 * leader rules, so the slide reads as a labelled diagram rather than a caption
 * under a picture. Cut: the plate's bracketed edge.
 */
export const SpotlightTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const subject: string = p.subject ?? slide.copy;
  const callouts: string[] = (p.callouts ?? []).slice(0, 3);
  const note: string | undefined = p.note;

  const image = p.image as { src: string; focus?: 'center' | 'top' | 'bottom'; tone?: 'block' | 'accent' } | undefined;
  const plate = { c: 0.8, r: 1.7, cs: 8.7, rs: 6 };
  /**
   * With a photograph, the plate splits: the image takes the top and a solid
   * strip carries the caption. Nothing is set over the picture — a duotone still
   * has highlights, and a headline that survives one crop fails on the next.
   */
  const strip = image ? 2.6 : plate.rs;

  return (
    <Canvas theme={theme}>
      {image ? (
        <ImagePlane
          theme={theme}
          t={t}
          frame={frame}
          c={plate.c}
          r={plate.r}
          cs={plate.cs}
          rs={plate.rs - strip}
          src={image.src}
          focus={image.focus}
          tone={image.tone ?? 'block'}
          from="left"
          beat={0}
        />
      ) : null}

      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={plate.c}
        r={plate.r + plate.rs - strip}
        cs={plate.cs}
        rs={strip}
        color={theme.palette.block}
        from="left"
        beat={image ? 1 : 0}
      />

      <Region c={plate.c - 0.25} r={plate.r - 0.25} cs={plate.cs + 0.5} rs={plate.rs + 0.5}>
        <Bracket theme={theme} t={t} frame={frame} beat={0} size={72} corner="tl" />
        <Bracket theme={theme} t={t} frame={frame} beat={1} size={72} corner="br" />
      </Region>

      <Region c={plate.c} r={plate.r + plate.rs - strip} cs={plate.cs} rs={strip}>
        <div
          style={{
            height: '100%',
            padding: image ? S.md : S.lg,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: image ? 'center' : 'flex-end',
          }}
        >
          <Label text={p.eyebrow ?? slide.beat} theme={theme} t={t} frame={frame} beat={0} surface="block" />
          <div style={{ height: S.sm }} />
          <Display
            text={subject}
            theme={theme}
            t={t}
            frame={frame}
            box={{
              width: ux(plate.cs) - (image ? S.md : S.lg) * 2,
              height: uy(image ? 1.3 : 3.8),
              maxLines: image ? 2 : 3,
            }}
            surface="block"
            ladder="displayCompact"
          />
        </div>
      </Region>

      {/* callouts as a numbered legend under the plate, each on its own leader */}
      <Region c={0} r={plate.r + plate.rs + 0.5} cs={12} rs={4.4}>
        <div
          style={{
            marginInlineStart: GRID.margin,
            marginInlineEnd: GRID.margin,
            display: 'flex',
            flexDirection: 'column',
            gap: S.md,
          }}
        >
          {callouts.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: S.md }}>
              <div
                style={{
                  fontFamily: utilityFont(theme),
                  fontSize: 21,
                  letterSpacing: '0.14em',
                  color: accentText(theme, 'field', 'body'),
                  width: 44,
                  flexShrink: 0,
                  ...fadeUp(frame, t.detail(i), t.ease, 10),
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
              <div
                style={{
                  width: 46,
                  height: 3,
                  marginBottom: 10,
                  flexShrink: 0,
                  backgroundColor: theme.palette.accent,
                  ...drawIn(frame, t.mark(i), 'x', t.ease),
                }}
              />
              <div
                style={{
                  fontFamily: bodyFont(theme),
                  fontSize: 32,
                  lineHeight: 1.28,
                  color: theme.palette.fieldInk,
                  ...fadeUp(frame, t.detail(i + 1), t.ease, 14),
                }}
              >
                {c}
              </div>
            </div>
          ))}
        </div>
      </Region>

      {note ? (
        <Region c={0} r={12.4} cs={12} rs={2.2}>
          <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
            <div
              style={{
                width: ux(2),
                height: 4,
                backgroundColor: theme.palette.accent,
                marginBottom: S.sm,
                ...drawIn(frame, t.mark(3), 'x', t.ease),
              }}
            />
            <Body
              text={note}
              theme={theme}
              t={t}
              frame={frame}
              box={{ width: ux(10.4) - GRID.margin, height: uy(1.7), maxLines: 2 }}
              surface="field"
              beat={3}
            />
          </div>
        </Region>
      ) : null}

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
