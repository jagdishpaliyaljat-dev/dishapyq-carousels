import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, popIn, fadeUp, drawIn } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Label } from '../primitives/Type';
import { MotifLayer } from '../primitives/Marks';
import { Chrome } from '../primitives/Chrome';
import { displayFont, utilityFont } from '../theme/resolveTheme';
import { GRID, ux, uy, S } from '../theme/scale';
import { alpha } from '../theme/contrast';

/**
 * TESTIMONIAL — a 380px initials disc bleeds off the left edge and overlaps the
 * block plane holding the quote, so the person is physically in front of what
 * they said. Rating is drawn as a filled bar-of-five, not emoji stars.
 * Cut: the disc's circumference against the plane's left edge.
 */
export const TestimonialTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const quote: string = p.quote ?? slide.copy;
  const attribution: string | undefined = p.attribution;
  const role: string | undefined = p.role;
  const initials: string = p.initials ?? (attribution ?? 'A B')
    .split(/\s+/)
    .slice(0, 2)
    .map((w: string) => w[0])
    .join('')
    .toUpperCase();
  const rating: number | undefined = p.rating;

  const disc = 340;

  return (
    <Canvas theme={theme}>
      <Block
        theme={theme}
        t={t}
        frame={frame}
        c={2.4}
        r={2.2}
        cs={10.6}
        rs={9.2}
        color={theme.palette.block}
        from="right"
        beat={0}
      />

      {/* initials disc, half off-canvas, in front of the plane */}
      <Region c={-0.55} r={4.5} cs={5} rs={5}>
        <div
          style={{
            width: disc,
            height: disc,
            borderRadius: disc,
            backgroundColor: theme.palette.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            ...popIn(frame, t.mark(0)),
          }}
        >
          <div
            style={{
              fontFamily: displayFont(theme),
              fontSize: 128,
              lineHeight: 1,
              color: theme.palette.accentInk,
              letterSpacing: '-0.03em',
            }}
          >
            {initials}
          </div>
        </div>
      </Region>

      <Region c={4.2} r={2.2} cs={8.8} rs={7.4}>
        <div
          style={{
            height: '100%',
            padding: `${S.lg}px ${GRID.margin}px ${S.md}px ${S.md}px`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {rating ? (
            <div style={{ display: 'flex', gap: 7, marginBottom: S.md }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 42,
                    height: 9,
                    backgroundColor:
                      i < rating ? theme.palette.accent : alpha(theme.palette.blockInk, 0.2),
                    ...drawIn(frame, t.mark(i), 'x', t.ease),
                  }}
                />
              ))}
            </div>
          ) : null}
          <Display
            text={quote}
            theme={theme}
            t={t}
            frame={frame}
            box={{ width: ux(8.8) - GRID.margin - S.md, height: uy(5), maxLines: 5 }}
            surface="block"
            ladder="cardTitle"
            group={2}
          />
        </div>
      </Region>

      {/* attribution hangs below the plane, aligned to the text column */}
      {attribution ? (
        <Region c={4.2} r={11.7} cs={8} rs={1.6}>
          <div style={{ ...fadeUp(frame, t.detail(3), t.ease, 14) }}>
            <div
              style={{
                fontFamily: utilityFont(theme),
                fontSize: 30,
                color: theme.palette.fieldInk,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              {attribution}
            </div>
            {role ? (
              <div
                style={{
                  fontFamily: utilityFont(theme),
                  fontSize: 22,
                  color: theme.palette.quiet,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginTop: 6,
                }}
              >
                {role}
              </div>
            ) : null}
          </div>
        </Region>
      ) : null}

      <MotifLayer theme={theme} t={t} frame={frame} zone="bottom-right" beat={3} scale={0.62} />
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
