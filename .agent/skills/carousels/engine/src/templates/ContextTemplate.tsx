import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Body, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { contextLayout, edgePad, fitBox } from '../theme/layout';
import { GRID, uy } from '../theme/scale';

/**
 * CONTEXT — an L-shaped cut. The headline gets the full width of the field at
 * the top so it can be set large; the paragraph sits inside a plane that bleeds
 * off the canvas, inset from the left so the field shows through as a gutter. A
 * drawn rule in that gutter ties the two together.
 *
 * Which way the plane bleeds — down-right, along the right side, raked, or
 * rounded — comes from the archetype's Cut.
 */
export const ContextTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const headline: string = p.headline ?? slide.copy.split(/[.!?]/)[0];
  const body: string = p.body ?? slide.copy;
  const eyebrow: string = p.eyebrow ?? slide.beat;

  const L = contextLayout(theme.archetype.cut, theme.archetype.cutRatio);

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

      {/* headline on the open field, with the full measure */}
      <Region {...L.head}>
        <div style={{ ...edgePad(L.head), height: '100%' }}>
          <Display
            text={headline}
            theme={theme}
            t={t}
            frame={frame}
            box={fitBox(L.head, L.headLines)}
            surface="field"
            align="left"
          />
        </div>
      </Region>

      {/* rule in the open gutter, running down alongside the plane */}
      <Region c={L.rule.c} r={L.rule.r} cs={0.5} rs={L.rule.len}>
        <div
          style={{
            width: 6,
            height: uy(L.rule.len),
            backgroundColor: theme.palette.accent,
            ...drawIn(frame, t.mark(0), 'y', t.ease, 'top center'),
          }}
        />
      </Region>

      {/* paragraph inside the plane */}
      <Region {...L.body}>
        <div
          style={{
            height: '100%',
            paddingLeft: L.bodyInset,
            paddingRight: L.body.c + L.body.cs >= GRID.cols ? GRID.margin : L.bodyInset,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Body
            text={body}
            theme={theme}
            t={t}
            frame={frame}
            box={fitBox(L.body, L.bodyLines, L.bodyInset)}
            surface="block"
            beat={1}
          />
        </div>
      </Region>

      <MotifLayer theme={theme} t={t} frame={frame} zone={L.motif} on={L.motifOn} beat={2} scale={0.85} />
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
