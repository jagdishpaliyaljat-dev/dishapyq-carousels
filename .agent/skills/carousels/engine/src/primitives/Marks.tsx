import React from 'react';
import { FullTheme } from '../theme/resolveTheme';
import { Timeline, drawIn, popIn, fadeUp, ambient, progress } from '../theme/motion';
import { alpha } from '../theme/contrast';
import { ux, uy } from '../theme/scale';

interface MarkBase {
  theme: FullTheme;
  t: Timeline;
  frame: number;
  beat?: number;
  color?: string;
}

/* ── instrument: measurement ─────────────────────────────────────────── */

/**
 * Baseline rule with alternating tick heights. Draws left to right, or bottom
 * to top when `vertical` — a standing bar needs a standing scale beside it.
 */
export const TickScale: React.FC<
  MarkBase & { width: number; count?: number; height?: number; flip?: boolean; vertical?: boolean }
> = ({ theme, t, frame, beat = 0, color, width, count = 14, height = 22, flip, vertical }) => {
  const c = color ?? theme.palette.quiet;

  if (vertical) {
    return (
      <div
        style={{
          height: width,
          display: 'flex',
          ...drawIn(frame, t.mark(beat), 'y', t.ease, 'bottom center'),
        }}
      >
        <div style={{ width: theme.archetype.stroke, backgroundColor: c }} />
        <div
          style={{
            width: height,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              style={{
                height: theme.archetype.stroke,
                width: i % 5 === 0 ? height : height * 0.45,
                backgroundColor: c,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ width, ...drawIn(frame, t.mark(beat), 'x', t.ease) }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: flip ? 'flex-start' : 'flex-end',
          height,
        }}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            style={{
              width: theme.archetype.stroke,
              height: i % 5 === 0 ? height : height * 0.45,
              backgroundColor: c,
            }}
          />
        ))}
      </div>
      <div style={{ height: theme.archetype.stroke, backgroundColor: c, marginTop: flip ? -theme.archetype.stroke : 0 }} />
    </div>
  );
};

export const DotMatrix: React.FC<MarkBase & { cols: number; rows: number; gap?: number; dot?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  cols,
  rows,
  gap = 22,
  dot = 6,
}) => {
  const c = color ?? theme.palette.accent;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${dot}px)`, gap }}>
      {Array.from({ length: cols * rows }).map((_, i) => (
        <div
          key={i}
          style={{
            width: dot,
            height: dot,
            backgroundColor: c,
            ...popIn(frame, t.at(420 + i * 14, 260)),
          }}
        />
      ))}
    </div>
  );
};

/** Corner bracket — technical framing device. */
export const Bracket: React.FC<MarkBase & { size: number; corner: 'tl' | 'tr' | 'bl' | 'br' }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size,
  corner,
}) => {
  const c = color ?? theme.palette.accent;
  const w = theme.archetype.stroke + 1;
  const vertical = { position: 'absolute' as const, width: w, height: size, backgroundColor: c };
  const horizontal = { position: 'absolute' as const, height: w, width: size, backgroundColor: c };
  const pos = {
    tl: { v: { left: 0, top: 0 }, h: { left: 0, top: 0 } },
    tr: { v: { right: 0, top: 0 }, h: { right: 0, top: 0 } },
    bl: { v: { left: 0, bottom: 0 }, h: { left: 0, bottom: 0 } },
    br: { v: { right: 0, bottom: 0 }, h: { right: 0, bottom: 0 } },
  }[corner];
  const grow = drawIn(frame, t.mark(beat), 'y', t.ease, corner[0] === 't' ? 'top center' : 'bottom center');
  const growH = drawIn(frame, t.mark(beat), 'x', t.ease, corner[1] === 'l' ? 'left center' : 'right center');
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ ...vertical, ...pos.v, ...grow }} />
      <div style={{ ...horizontal, ...pos.h, ...growH }} />
    </div>
  );
};

/* ── broadside: rules & badge ────────────────────────────────────────── */

export const RuleStack: React.FC<MarkBase & { width: number; rules?: number; gap?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  width,
  rules = 3,
  gap = 10,
}) => {
  const c = color ?? theme.palette.fieldInk;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {Array.from({ length: rules }).map((_, i) => (
        <div
          key={i}
          style={{
            height: theme.archetype.stroke * (i === 0 ? 1 : 0.34),
            width: width * (1 - i * 0.22),
            backgroundColor: c,
            ...drawIn(frame, t.mark(beat + i), 'x', t.ease),
          }}
        />
      ))}
    </div>
  );
};

/** Circular badge with an inner ring — editorial seal. */
export const Rosette: React.FC<MarkBase & { size: number; label?: string }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size,
  label,
}) => {
  const c = color ?? theme.palette.accent;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: c,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...popIn(frame, t.mark(beat)),
      }}
    >
      <div
        style={{
          width: size - 16,
          height: size - 16,
          borderRadius: size,
          border: `2px solid ${alpha(theme.palette.accentInk, 0.45)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: theme.palette.accentInk,
          fontSize: size * 0.3,
          fontWeight: 700,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/* ── riso: blobs & halftone ──────────────────────────────────────────── */

export const Blob: React.FC<MarkBase & { size: number; ratio?: number; drift?: boolean; duration?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size,
  ratio = 1,
  drift,
  duration = 120,
}) => {
  const c = color ?? theme.palette.accent;
  const y = drift ? ambient(frame, duration, 8) : 0;
  const pop = popIn(frame, t.mark(beat));
  return (
    <div
      style={{
        width: size,
        height: size * ratio,
        borderRadius: size,
        backgroundColor: c,
        mixBlendMode: theme.archetype.blendOverlaps ? 'multiply' : undefined,
        opacity: pop.opacity,
        transform: `${pop.transform} translateY(${y}px)`,
      }}
    />
  );
};

export const Halftone: React.FC<MarkBase & { width: number; height: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  width,
  height,
}) => {
  const c = color ?? theme.palette.accent;
  return (
    <div
      style={{
        width,
        height,
        backgroundImage: `radial-gradient(${c} 3px, transparent 3.4px)`,
        backgroundSize: '18px 18px',
        mixBlendMode: theme.archetype.blendOverlaps ? 'multiply' : undefined,
        ...fadeUp(frame, t.mark(beat), t.ease, 0),
      }}
    />
  );
};

/* ── terrace: arcs ───────────────────────────────────────────────────── */

export const ArcShape: React.FC<
  MarkBase & { size: number; kind?: 'half' | 'quarter'; rotate?: number; hollow?: number }
> = ({ theme, t, frame, beat = 0, color, size, kind = 'half', rotate = 0, hollow }) => {
  const c = color ?? theme.palette.accent;
  const radius = kind === 'half' ? `${size}px ${size}px 0 0` : `${size}px 0 0 0`;
  const pop = popIn(frame, t.mark(beat));
  return (
    <div
      style={{
        width: size,
        height: kind === 'half' ? size / 2 : size,
        borderRadius: radius,
        backgroundColor: hollow ? 'transparent' : c,
        border: hollow ? `${hollow}px solid ${c}` : undefined,
        borderBottom: hollow ? 'none' : undefined,
        transform: `${pop.transform} rotate(${rotate}deg)`,
        opacity: pop.opacity,
        transformOrigin: 'bottom center',
      }}
    />
  );
};

/* ── blueprint: technical drawing ────────────────────────────────────── */

/** Dimension line with end ticks — reads as a measured drawing. */
export const DimensionLine: React.FC<MarkBase & { length: number; vertical?: boolean }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  length,
  vertical,
}) => {
  const c = color ?? theme.palette.accent;
  const cap = 14;
  return (
    <div
      style={{
        position: 'relative',
        width: vertical ? cap : length,
        height: vertical ? length : cap,
        ...drawIn(frame, t.mark(beat), vertical ? 'y' : 'x', t.ease, vertical ? 'top center' : 'left center'),
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: vertical ? cap / 2 - 1 : 0,
          top: vertical ? 0 : cap / 2 - 1,
          width: vertical ? 2 : length,
          height: vertical ? length : 2,
          backgroundColor: c,
        }}
      />
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: vertical ? 0 : i ? length - 2 : 0,
            top: vertical ? (i ? length - 2 : 0) : 0,
            width: vertical ? cap : 2,
            height: vertical ? 2 : cap,
            backgroundColor: c,
          }}
        />
      ))}
    </div>
  );
};

export const RegisterMark: React.FC<MarkBase & { size?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size = 26,
}) => {
  const c = color ?? theme.palette.accent;
  return (
    <div style={{ position: 'relative', width: size, height: size, ...popIn(frame, t.mark(beat)) }}>
      <div style={{ position: 'absolute', left: size / 2 - 1, top: 0, width: 2, height: size, backgroundColor: c }} />
      <div style={{ position: 'absolute', top: size / 2 - 1, left: 0, height: 2, width: size, backgroundColor: c }} />
      <div
        style={{
          position: 'absolute',
          inset: size * 0.22,
          border: `2px solid ${c}`,
          borderRadius: size,
        }}
      />
    </div>
  );
};

/**
 * Quote mark drawn as two tapered bars rather than set as a glyph — display
 * faces render " as a pair of slabs anyway, and drawing it means it scales with
 * the composition and picks up the archetype's corner language.
 */
export const QuoteMark: React.FC<MarkBase & { size: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size,
}) => {
  const c = color ?? theme.palette.accent;
  const barW = size * 0.3;
  const round = theme.archetype.radius === 999 ? barW / 2 : theme.archetype.radius;
  return (
    <div style={{ display: 'flex', gap: size * 0.16, ...popIn(frame, t.mark(beat)) }}>
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            width: barW,
            height: size,
            backgroundColor: c,
            borderRadius: `${round}px ${round}px ${barW * 0.9}px ${barW * 0.9}px`,
            transform: 'skewX(-10deg)',
            clipPath: 'polygon(0 0, 100% 0, 72% 100%, 26% 100%)',
          }}
        />
      ))}
    </div>
  );
};

/* ── aperture: rings ─────────────────────────────────────────────────── */

export const ApertureRing: React.FC<MarkBase & { size: number; thickness?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size,
  thickness = 3,
}) => {
  const c = color ?? theme.palette.quiet;
  const pop = popIn(frame, t.mark(beat));
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        border: `${thickness}px solid ${c}`,
        opacity: pop.opacity,
        transform: pop.transform,
      }}
    />
  );
};

/* ── clinic / atlas: waves ───────────────────────────────────────────── */

/**
 * Stacked sine rules — reads as a signal trace or a contour line. Drawn as SVG
 * so the stroke stays crisp at any width, and swept in left to right.
 */
export const WaveRules: React.FC<
  MarkBase & { width: number; height?: number; lines?: number }
> = ({ theme, t, frame, beat = 0, color, width, height = 92, lines = 3 }) => {
  const c = color ?? theme.palette.quiet;
  const step = height / (lines + 1);
  const path = (y: number, amp: number) => {
    const seg = width / 4;
    return `M 0 ${y} C ${seg * 0.5} ${y - amp}, ${seg * 1.5} ${y + amp}, ${seg * 2} ${y} S ${
      seg * 3.5
    } ${y - amp}, ${width} ${y}`;
  };
  return (
    <div style={{ width, height, ...drawIn(frame, t.mark(beat), 'x', t.ease) }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
        {Array.from({ length: lines }).map((_, i) => (
          <path
            key={i}
            d={path(step * (i + 1), 9 + i * 4)}
            stroke={i === lines - 1 ? theme.palette.accent : c}
            strokeWidth={theme.archetype.stroke}
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
};

/* ── gallery: nested frames ──────────────────────────────────────────── */

/** Concentric offset frames — a mount around nothing, which is the point. */
export const FrameStack: React.FC<MarkBase & { size: number; frames?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  size,
  frames = 3,
}) => {
  const c = color ?? theme.palette.quiet;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {Array.from({ length: frames }).map((_, i) => {
        const inset = i * (size * 0.13);
        const pop = popIn(frame, t.mark(beat + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: inset,
              top: inset,
              right: inset,
              bottom: inset,
              border: `${theme.archetype.stroke + (i === 0 ? 1 : 0)}px solid ${
                i === frames - 1 ? theme.palette.accent : c
              }`,
              opacity: pop.opacity,
              transform: pop.transform,
            }}
          />
        );
      })}
    </div>
  );
};

/* ── track: lane markings ────────────────────────────────────────────── */

/** Lane stripes with a chevron pace mark — race-bib vernacular. */
export const Lanes: React.FC<MarkBase & { width: number; lanes?: number }> = ({
  theme,
  t,
  frame,
  beat = 0,
  color,
  width,
  lanes = 4,
}) => {
  const c = color ?? theme.palette.quiet;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width }}>
      {Array.from({ length: lanes }).map((_, i) => (
        <div
          key={i}
          style={{
            height: theme.archetype.stroke,
            width: width * (1 - i * 0.16),
            backgroundColor: i === 0 ? theme.palette.accent : c,
            ...drawIn(frame, t.mark(beat + i), 'x', t.ease),
          }}
        />
      ))}
    </div>
  );
};

/**
 * Ring gauge — the measured value as an arc rather than a bar.
 *
 * Used by stat slides whose Cut is curved: those compositions have no straight
 * edge for a bar to align to, so a bar reads as imported from another design.
 * Sweeps clockwise from 12 o'clock and stops at the measured fraction.
 */
export const RingGauge: React.FC<
  MarkBase & { size: number; fill: number; trackColor?: string }
> = ({ theme, t, frame, beat = 0, color, size, fill, trackColor }) => {
  const c = color ?? theme.palette.accent;
  const stroke = Math.max(14, Math.round(size * 0.11));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const swept = circumference * fill * progress(frame, t.mark(beat), t.ease);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={trackColor ?? alpha(theme.palette.fieldInk, 0.16)}
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={c}
        strokeWidth={stroke}
        strokeLinecap="butt"
        strokeDasharray={`${swept} ${circumference}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
};

/* ── motif dispatcher ────────────────────────────────────────────────── */

export type Zone = 'top-right' | 'bottom-right' | 'bottom-left' | 'top-left';

const zoneStyle = (zone: Zone): React.CSSProperties => ({
  position: 'absolute',
  // bottom zones clear the chrome band, which owns the last ~90px
  ...(zone.includes('top') ? { top: uy(0.7) } : { bottom: uy(1.65) }),
  ...(zone.includes('right') ? { right: ux(0.8) } : { left: ux(0.8) }),
  display: 'flex',
  alignItems: zone.includes('right') ? 'flex-end' : 'flex-start',
  flexDirection: 'column',
  gap: 14,
});

/**
 * Archetype-appropriate decoration for a corner zone, so every template gets
 * real graphics without hand-authoring six variants each.
 */
export const MotifLayer: React.FC<
  MarkBase & {
    zone?: Zone;
    scale?: number;
    on?: 'field' | 'block' | 'accent';
    /**
     * How many marks to draw. Templates pass the count of the thing the slide is
     * actually about — items in the list, steps in the method, events on the
     * timeline — so the motif says something true instead of decorating a corner.
     * Clamped, because a corner mark is not a chart.
     */
    count?: number;
  }
> = ({ theme, t, frame, beat = 2, zone = 'top-right', scale = 1, on = 'field', count }) => {
  const n = (min: number, max: number, fallback: number) =>
    count === undefined ? fallback : Math.min(max, Math.max(min, Math.round(count)));
  const c =
    on === 'field'
      ? theme.palette.accent
      : on === 'block'
      ? theme.palette.blockInk
      : theme.palette.accentInk;
  const quiet =
    on === 'field'
      ? theme.palette.quiet
      : on === 'block'
      ? alpha(theme.palette.blockInk, 0.55)
      : alpha(theme.palette.accentInk, 0.55);

  const body = (() => {
    switch (theme.archetype.motif) {
      case 'ticks':
        return (
          <>
            <TickScale theme={theme} t={t} frame={frame} beat={beat} width={210 * scale} count={n(4, 14, 12)} color={quiet} />
            <DotMatrix theme={theme} t={t} frame={frame} beat={beat} cols={n(2, 5, 4)} rows={2} color={c} dot={5} gap={16} />
          </>
        );
      case 'rules':
        return <RuleStack theme={theme} t={t} frame={frame} beat={beat} width={240 * scale} rules={n(2, 6, 4)} color={c} />;
      case 'blobs':
        return (
          <div style={{ position: 'relative', width: 190 * scale, height: 150 * scale }}>
            <div style={{ position: 'absolute', left: 0, top: 0 }}>
              <Blob theme={theme} t={t} frame={frame} beat={beat} size={120 * scale} color={c} />
            </div>
            <div style={{ position: 'absolute', left: 62 * scale, top: 46 * scale }}>
              <Blob theme={theme} t={t} frame={frame} beat={beat + 1} size={96 * scale} color={theme.palette.block} />
            </div>
          </div>
        );
      case 'arcs':
        return (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
            <ArcShape theme={theme} t={t} frame={frame} beat={beat} size={110 * scale} color={c} />
            <ArcShape theme={theme} t={t} frame={frame} beat={beat + 1} size={72 * scale} color={quiet} hollow={3} />
          </div>
        );
      case 'hairline':
        return (
          <>
            <DimensionLine theme={theme} t={t} frame={frame} beat={beat} length={220 * scale} color={c} />
            <RegisterMark theme={theme} t={t} frame={frame} beat={beat + 1} color={quiet} />
          </>
        );
      case 'waves':
        return <WaveRules theme={theme} t={t} frame={frame} beat={beat} width={230 * scale} lines={n(2, 5, 3)} color={quiet} />;
      case 'stack':
        return <FrameStack theme={theme} t={t} frame={frame} beat={beat} size={150 * scale} frames={n(2, 5, 3)} color={quiet} />;
      case 'lanes':
        return <Lanes theme={theme} t={t} frame={frame} beat={beat} width={230 * scale} lanes={n(3, 7, 5)} color={quiet} />;
      case 'registration':
      default:
        return (
          <>
            <ApertureRing theme={theme} t={t} frame={frame} beat={beat} size={128 * scale} color={quiet} />
            <RegisterMark theme={theme} t={t} frame={frame} beat={beat + 1} size={20} color={theme.palette.accent} />
          </>
        );
    }
  })();

  return <div style={zoneStyle(zone)}>{body}</div>;
};
