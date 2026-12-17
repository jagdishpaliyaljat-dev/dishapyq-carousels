import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, wipeIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Body, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { insightLayout } from '../theme/layout';
import { ux, uy, S } from '../theme/scale';

/**
 * INSIGHT — a single statement on a card that is lifted off the field by an
 * offset plane behind it. The card's shape and placement come from the
 * archetype's Cut: a low wide plate, a tall right-hand card, a raked card, a
 * dome, or a circle that irises open.
 */
export const InsightTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const headline: string = p.headline ?? slide.copy;
  const statement = slide.density === 'statement';
  const note: string | undefined = statement ? undefined : p.note;
  const eyebrow: string = p.eyebrow ?? 'Insight';

  const L = insightLayout(theme.archetype.cut, theme.archetype.cutRatio);
  // an archetype whose corner language is round still gets hard-edged planes,
  // unless the Cut itself has already shaped this card
  const round = L.cardShape ? undefined : theme.archetype.radius === 999 ? 28 : theme.archetype.radius;

  const contentWidth = ux(L.card.cs) - L.inset * 2;

  return (
    <Canvas theme={theme}>
      {/* offset accent plane — the layer that makes this composition */}
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={L.card.c + L.shadow.dc}
        r={L.card.r + L.shadow.dr}
        cs={L.card.cs}
        rs={L.card.rs}
        color={theme.palette.accent}
        from={L.shadowFrom}
        reveal={L.reveal}
        radius={round}
        style={L.cardShape}
        beat={0}
        blend
      />

      <Block
        theme={theme}
        t={t}
        frame={frame}
        {...L.card}
        color={theme.palette.block}
        from={L.cardFrom}
        reveal={L.reveal}
        radius={round}
        style={L.cardShape}
        beat={1}
      />

      <Region {...L.card}>
        <div
          style={{
            height: '100%',
            padding: `${L.insetTop}px ${L.inset}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: L.align === 'center' ? 'center' : 'flex-start',
            justifyContent: 'center',
            textAlign: L.align,
          }}
        >
          <Label text={eyebrow} theme={theme} t={t} frame={frame} beat={0} surface="block" />
          <div style={{ height: S.md }} />
          <Display
            text={headline}
            theme={theme}
            t={t}
            frame={frame}
            box={{
              width: contentWidth,
              height: uy(L.card.rs) - L.insetTop * 2 - (note ? 150 : 60),
              maxLines: 5,
            }}
            surface="block"
            align={L.align}
            ladder={statement ? 'display' : 'displayCompact'}
          />
          {note ? (
            <>
              <div
                style={{
                  width: 84,
                  height: 4,
                  backgroundColor: theme.palette.accent,
                  margin: `${S.md}px 0`,
                }}
              />
              <Body
                text={note}
                theme={theme}
                t={t}
                frame={frame}
                box={{ width: contentWidth - 24, height: uy(1.9), maxLines: 3 }}
                surface="block"
                align={L.align}
                ladder="bodyCompact"
                beat={2}
              />
            </>
          ) : null}
        </div>
      </Region>

      {/* field-level mark: the aperture the card sits inside */}
      {L.bar ? (
        <Region c={L.bar.c} r={L.bar.r} cs={L.bar.cs} rs={1.2}>
          <div
            style={{
              width: ux(L.bar.cs),
              height: 6,
              backgroundColor: theme.palette.accent,
              ...wipeIn(frame, t.mark(0), 'left', t.ease),
            }}
          />
        </Region>
      ) : null}

      <MotifLayer theme={theme} t={t} frame={frame} zone={L.motif} beat={3} scale={0.75} />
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
