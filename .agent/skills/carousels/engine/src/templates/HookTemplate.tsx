import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Body, Label } from '../primitives/Type';
import { ImagePlane } from '../primitives/ImagePlane';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { hookLayout, asStatement, edgePad, fitBox } from '../theme/layout';
import { ux, uy } from '../theme/scale';

/**
 * HOOK — oversized headline played against the archetype's dominant plane.
 *
 * The composition is not fixed here: `hookLayout` turns the archetype's Cut
 * axis into geometry, so a horizontal-cut archetype gets a bottom band with the
 * headline hanging off it, a vertical cut gets a full-height spine with the
 * eyebrow running up it, a diagonal cut gets a raked plane, and arc/aperture
 * get a dome or a circle with centred type.
 */
export const HookTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const headline: string = p.headline ?? slide.copy;
  // a statement slide is the headline and nothing else; the plane stops being a
  // container and becomes a field of colour
  const statement = slide.density === 'statement';
  const image = p.image as { src: string; focus?: 'center' | 'top' | 'bottom'; tone?: 'block' | 'accent' } | undefined;
  // no copy sits on a photograph: the image takes the plane, the headline keeps
  // the field, and the kicker steps aside rather than fighting the highlights
  const kicker: string | undefined = statement || image ? undefined : p.kicker;
  const eyebrow: string = p.eyebrow ?? slide.beat;

  const base = hookLayout(theme.archetype.cut, theme.archetype.cutRatio);
  const L = statement ? asStatement(base, theme.archetype.cut) : base;

  return (
    <Canvas theme={theme}>
      {image ? (
        <ImagePlane
          theme={theme}
          t={t}
          frame={frame}
          {...L.plane}
          src={image.src}
          focus={image.focus}
          tone={image.tone ?? 'accent'}
          from={L.from}
          reveal={L.reveal}
          beat={0}
        />
      ) : (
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
      )}

      {/* the Cut restated as a drawn rule, where the plane edge needs help.
          A statement slide has one line and one plane; a second mark is noise. */}
      {L.rule && !statement ? (
        <Region c={L.rule.c} r={L.rule.r} cs={L.rule.axis === 'x' ? L.rule.len : 0.6} rs={L.rule.axis === 'x' ? 0.5 : L.rule.len}>
          <div
            style={{
              ...edgePad({ ...L.rule, cs: L.rule.len, rs: 0.5 }),
              ...(L.rule.axis === 'x'
                ? { height: 8, width: ux(L.rule.len) - 72 }
                : { width: 8, height: uy(L.rule.len) }),
              backgroundColor: theme.palette.accent,
              ...drawIn(
                frame,
                t.mark(0),
                L.rule.axis,
                t.ease,
                L.rule.axis === 'x' ? 'left center' : 'top center'
              ),
            }}
          />
        </Region>
      ) : null}

      <Region {...L.eyebrow}>
        {L.eyebrowRotated ? (
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
            }}
          >
            <Label text={eyebrow} theme={theme} t={t} frame={frame} beat={0} surface={L.eyebrowSurface} />
          </div>
        ) : (
          <div style={{ ...edgePad(L.eyebrow), textAlign: L.headAlign }}>
            <Label text={eyebrow} theme={theme} t={t} frame={frame} beat={0} surface={L.eyebrowSurface} />
          </div>
        )}
      </Region>

      <Region {...L.head}>
        <div
          style={{
            ...edgePad(L.head),
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: L.headAnchor,
            alignItems: L.headAlign === 'center' ? 'center' : 'flex-start',
            paddingBottom: 12,
          }}
        >
          <Display
            text={headline}
            theme={theme}
            t={t}
            frame={frame}
            box={fitBox(L.head, statement ? 3 : L.headLines)}
            ladder={statement ? 'statement' : 'display'}
            surface="field"
            align={L.headAlign}
          />
        </div>
      </Region>

      {kicker ? (
        <Region {...L.kicker}>
          <div style={{ ...edgePad(L.kicker), display: 'flex', justifyContent: L.kickerAlign === 'center' ? 'center' : 'flex-start' }}>
            <Body
              text={kicker}
              theme={theme}
              t={t}
              frame={frame}
              box={fitBox(L.kicker, 3)}
              surface={L.kickerSurface}
              align={L.kickerAlign}
              beat={1}
            />
          </div>
        </Region>
      ) : null}

      <MotifLayer theme={theme} t={t} frame={frame} zone={L.motif} beat={2} scale={1.05} />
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
