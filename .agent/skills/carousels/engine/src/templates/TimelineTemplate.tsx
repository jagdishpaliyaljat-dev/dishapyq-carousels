import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SlideProps } from '../types';
import { timeline, drawIn, popIn, fadeUp } from '../theme/motion';
import { Canvas } from '../primitives/Canvas';
import { Region } from '../primitives/Region';
import { Block } from '../primitives/Block';
import { Display, Label } from '../primitives/Type';
import { Chrome } from '../primitives/Chrome';
import { utilityFont, bodyFont, accentText } from '../theme/resolveTheme';
import { GRID, ux, uy, S } from '../theme/scale';
import { alpha } from '../theme/contrast';

interface Event {
  when: string;
  what: string;
}

/**
 * TIMELINE — the spine is offset to column 3.2, not centred, so the dates read
 * as a left-hand gutter and the events as a text column. The final event lands
 * on the accent plane, which is the point of most timelines.
 * Cut: vertical along the spine.
 */
export const TimelineTemplate: React.FC<SlideProps> = ({ slide, theme, totalSlides }) => {
  const frame = useCurrentFrame();
  const t = timeline(theme.motion.personality, theme.motion.tempo);
  const p = slide.props ?? {};
  const events: Event[] = (p.events ?? []).slice(0, 5);
  const title: string | undefined = p.title;

  const SPINE = 3.2;
  const top = title ? 4.4 : 2.6;
  const bottom = 13;
  const step = events.length > 1 ? (bottom - top) / (events.length - 1) : 0;
  const lastIdx = events.length - 1;

  return (
    <Canvas theme={theme}>
      {/* the last event's plane, bleeding right */}
      {events.length ? (
        <Block
          theme={theme}
          t={t}
          frame={frame}
          c={SPINE + 0.4}
          r={top + step * lastIdx - 0.75}
          cs={9.5}
          rs={1.9}
          color={theme.palette.accent}
          from="right"
          beat={1}
        />
      ) : null}

      {title ? (
        <Region c={0} r={1.2} cs={12} rs={2.2}>
          <div style={{ marginInlineStart: GRID.margin, marginInlineEnd: GRID.margin }}>
            <Label text={p.eyebrow ?? slide.beat} theme={theme} t={t} frame={frame} beat={0} />
            <div style={{ height: S.xs }} />
            <Display
              text={title}
              theme={theme}
              t={t}
              frame={frame}
              box={{ width: ux(9.6) - GRID.margin, height: uy(1.6), maxLines: 2 }}
              surface="field"
              ladder="cardTitle"
            />
          </div>
        </Region>
      ) : null}

      {/* spine */}
      <Region c={SPINE} r={top - 0.5} cs={0.3} rs={bottom - top + 1}>
        <div
          style={{
            width: 4,
            height: '100%',
            backgroundColor: alpha(theme.palette.fieldInk, 0.28),
            ...drawIn(frame, t.mark(0), 'y', t.ease, 'top center'),
          }}
        />
      </Region>

      {events.map((e, i) => {
        const r = top + step * i;
        const isLast = i === lastIdx;
        const ink = isLast ? theme.palette.accentInk : theme.palette.fieldInk;
        return (
          <React.Fragment key={i}>
            {/* date in the left gutter */}
            <Region c={0} r={r - 0.32} cs={SPINE} rs={0.9}>
              <div
                style={{
                  marginInlineStart: GRID.margin,
                  textAlign: 'right',
                  paddingRight: S.lg,
                  fontFamily: utilityFont(theme),
                  fontSize: 25,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: isLast ? accentText(theme, 'field', 'body') : theme.palette.quiet,
                  ...fadeUp(frame, t.detail(i), t.ease, 12),
                }}
              >
                {e.when}
              </div>
            </Region>

            {/* node on the spine */}
            <Region c={SPINE - 0.16} r={r - 0.2} cs={0.6} rs={0.6}>
              <div
                style={{
                  width: isLast ? 30 : 20,
                  height: isLast ? 30 : 20,
                  borderRadius: 30,
                  backgroundColor: isLast ? theme.palette.accent : theme.palette.fieldInk,
                  border: isLast ? `5px solid ${theme.palette.field}` : undefined,
                  marginTop: isLast ? -4 : 0,
                  ...popIn(frame, t.mark(i + 1)),
                }}
              />
            </Region>

            {/* event text */}
            <Region c={SPINE + 0.55} r={r - 0.34} cs={12 - SPINE - 0.55} rs={1.1}>
              <div
                style={{
                  paddingRight: GRID.margin,
                  paddingLeft: isLast ? S.md : 0,
                  fontFamily: bodyFont(theme),
                  fontSize: 32,
                  lineHeight: 1.24,
                  color: ink,
                  ...fadeUp(frame, t.detail(i + 1), t.ease, 14),
                }}
              >
                {e.what}
              </div>
            </Region>
          </React.Fragment>
        );
      })}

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
