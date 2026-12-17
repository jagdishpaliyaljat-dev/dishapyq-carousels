import React from 'react';
import {
  FullTheme,
  displayFont,
  bodyFont,
  utilityFont,
  displayWeight,
  bodyWeight,
  utilityWeight,
  inkOn,
  emphasisColor,
} from '../theme/resolveTheme';
import { LEADING, TRACKING } from '../theme/scale';
import { fitText, fitLine, LADDER, FitBox, FitSpec } from '../theme/fit';
import { Span, riseIn, fadeUp, countUp, Timeline } from '../theme/motion';
import { inkFor } from '../theme/contrast';

import { Surface } from '../types';
export type { Surface };

/** `**emphasis**` -> segments. Raw asterisks on screen was a real bug; this is the fix. */
export interface Seg {
  text: string;
  em: boolean;
}

export const parseEmphasis = (input: string): Seg[] => {
  const out: Seg[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    if (m.index > last) out.push({ text: input.slice(last, m.index), em: false });
    out.push({ text: m[1], em: true });
    last = m.index + m[0].length;
  }
  if (last < input.length) out.push({ text: input.slice(last), em: false });
  return out.length ? out : [{ text: input, em: false }];
};

export const plainText = (input: string) => parseEmphasis(input).map((s) => s.text).join('');

interface Word {
  text: string;
  em: boolean;
}

/**
 * Templates describe alignment left-to-right; the canvas decides which side
 * that is. `start`/`end` follow the slide's writing direction, so one RTL flag
 * mirrors every headline without touching a template.
 */
const logicalAlign = (a: 'left' | 'center' | 'right') =>
  a === 'left' ? 'start' : a === 'right' ? 'end' : 'center';

/** Punctuation that must never start a word — it belongs to the word before it. */
const TRAILING_PUNCT = /^[,.;:!?…)\]}»”’%]+$/;

const toWords = (segs: Seg[]): Word[] => {
  const words: Word[] = [];
  segs.forEach((seg) => {
    seg.text.split(/(\s+)/).forEach((piece) => {
      if (!piece.trim()) return;
      // Emphasis ends a segment, so the comma in "**queue**, not…" arrives as its
      // own token and the per-word margin opened a gap before it. Reattach it.
      if (TRAILING_PUNCT.test(piece) && words.length) {
        words[words.length - 1].text += piece;
        return;
      }
      words.push({ text: piece, em: seg.em });
    });
  });
  return words;
};

/** Emphasis rendering: tint on the field, marker highlight, or underline on planes. */
const emphasisStyle = (theme: FullTheme, surface: Surface, fontSize: number): React.CSSProperties => {
  const { archetype, palette } = theme;
  if (surface === 'field' && archetype.emphasisStyle === 'tint') {
    const tint = emphasisColor(theme);
    // on an inverted field the archetype's emphasis colour can collapse to plain
    // ink, which is emphasis nobody can see. Fall through to the underline.
    if (tint !== inkOn(theme, 'field')) return { color: tint };
  }
  if (surface === 'field' && archetype.emphasisStyle === 'marker') {
    return {
      backgroundColor: palette.accent,
      color: inkFor(palette.accent, palette.fieldInk, palette.accentInk),
      padding: `0 ${Math.round(fontSize * 0.08)}px`,
      borderRadius: Math.min(archetype.radius, 10),
      boxDecorationBreak: 'clone',
    };
  }
  // On a block/accent plane, tinting fights the plane. Underline instead.
  return {
    boxShadow: `inset 0 -${Math.max(3, Math.round(fontSize * 0.07))}px 0 ${palette.accent}`,
  };
};

interface DisplayProps {
  text: string;
  theme: FullTheme;
  t: Timeline;
  frame: number;
  box: FitBox;
  surface?: Surface;
  align?: 'left' | 'center' | 'right';
  /** Which beat the first word starts on. */
  beat?: number;
  ladder?: keyof typeof LADDER;
  color?: string;
  leading?: number;
  style?: React.CSSProperties;
  /** Words per stagger step — 1 is per-word, 2 groups pairs. */
  group?: number;
}

/**
 * Display type. Fitted to its box, revealed word-group by word-group with each
 * group rising behind its own mask.
 */
export const Display: React.FC<DisplayProps> = ({
  text,
  theme,
  t,
  frame,
  box,
  surface = 'field',
  align = 'left',
  beat = 0,
  ladder = 'display',
  color,
  leading = LEADING.display,
  style,
  group = 1,
}) => {
  const spec: FitSpec = {
    family: theme.archetype.fonts.display.family,
    weight: displayWeight(theme),
    leading,
    tracking: -0.02,
    wordGap: 0.22,
  };
  const flat = plainText(text);
  const { fontSize } = fitText(flat, spec, box, LADDER[ladder]);
  const words = toWords(parseEmphasis(text));

  return (
    <div
      style={{
        fontFamily: displayFont(theme),
        fontWeight: displayWeight(theme),
        fontSize,
        lineHeight: leading,
        letterSpacing: TRACKING.displayTight,
        // several display faces default to oldstyle figures; digits in a headline
        // must line up with the caps around them
        fontVariantNumeric: 'lining-nums',
        color: color ?? inkOn(theme, surface),
        textAlign: logicalAlign(align),
        width: box.width,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const step = Math.floor(i / group);
        const span: Span = t.type(beat + step);
        const rise = riseIn(frame, span, t.ease, fontSize * 0.9);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              paddingBottom: fontSize * 0.14,
              marginBottom: -fontSize * 0.14,
              marginInlineEnd: fontSize * 0.22,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                ...rise,
                ...(w.em ? emphasisStyle(theme, surface, fontSize) : null),
              }}
            >
              {w.text}
            </span>
          </span>
        );
      })}
    </div>
  );
};

interface BodyProps {
  text: string;
  theme: FullTheme;
  t: Timeline;
  frame: number;
  box: FitBox;
  surface?: Surface;
  align?: 'left' | 'center' | 'right';
  beat?: number;
  ladder?: 'body' | 'bodyCompact';
  color?: string;
  quiet?: boolean;
  style?: React.CSSProperties;
}

/** Body copy. Fitted, then revealed sentence by sentence. */
export const Body: React.FC<BodyProps> = ({
  text,
  theme,
  t,
  frame,
  box,
  surface = 'field',
  align = 'left',
  beat = 0,
  ladder = 'body',
  color,
  quiet,
  style,
}) => {
  const spec: FitSpec = {
    family: theme.archetype.fonts.body.family,
    weight: bodyWeight(theme),
    leading: LEADING.body,
  };
  const flat = plainText(text);
  const { fontSize } = fitText(flat, spec, box, LADDER[ladder]);
  const sentences = flat.match(/[^.!?]+[.!?]*\s*/g) ?? [flat];
  const segs = parseEmphasis(text);
  const hasEm = segs.some((s) => s.em);

  const baseColor = color ?? (quiet && surface === 'field' ? theme.palette.quiet : inkOn(theme, surface));

  const wrapper: React.CSSProperties = {
    fontFamily: bodyFont(theme),
    fontWeight: bodyWeight(theme),
    fontSize,
    lineHeight: LEADING.body,
    fontVariantNumeric: 'lining-nums',
    color: baseColor,
    textAlign: logicalAlign(align),
    width: box.width,
    ...style,
  };

  // With emphasis present, animate as one unit so the marker/tint stays inline.
  if (hasEm) {
    return (
      <div style={{ ...wrapper, ...fadeUp(frame, t.detail(beat), t.ease) }}>
        {segs.map((s, i) => (
          <span key={i} style={s.em ? emphasisStyle(theme, surface, fontSize) : undefined}>
            {s.text}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div style={wrapper}>
      {sentences.map((s, i) => (
        <span
          key={i}
          style={{ display: 'inline', ...fadeUp(frame, t.detail(beat + i), t.ease) }}
        >
          {s}
        </span>
      ))}
    </div>
  );
};

/** Uppercase tracked utility type: eyebrows, role labels, chrome, axis captions. */
export const Label: React.FC<{
  text: string;
  theme: FullTheme;
  t: Timeline;
  frame: number;
  surface?: Surface;
  color?: string;
  beat?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ text, theme, t, frame, surface = 'field', color, beat = 0, size = 21, style }) => (
  <div
    style={{
      fontFamily: utilityFont(theme),
      fontWeight: utilityWeight(theme),
      fontSize: size,
      letterSpacing: TRACKING.label,
      textTransform: 'uppercase',
      lineHeight: LEADING.label,
      color: color ?? (surface === 'field' ? theme.palette.quiet : inkOn(theme, surface)),
      ...fadeUp(frame, t.detail(beat), t.ease, 10),
      ...style,
    }}
  >
    {text}
  </div>
);

/** The biggest thing in the system. Counts up, keeps its unit. */
export const Numeral: React.FC<{
  value: string;
  theme: FullTheme;
  t: Timeline;
  frame: number;
  surface?: Surface;
  color?: string;
  box: FitBox;
  beat?: number;
  ladder?: 'numeral' | 'numeralSmall';
  style?: React.CSSProperties;
}> = ({ value, theme, t, frame, surface = 'field', color, box, beat = 0, ladder = 'numeral', style }) => {
  const spec: FitSpec = {
    family: theme.archetype.fonts.display.family,
    weight: displayWeight(theme),
    leading: LEADING.numeral,
    tracking: -0.015,
  };
  // fit the final value, not the counting value, so the size never changes mid-count
  const { fontSize } = fitLine(value, spec, box, LADDER[ladder]);
  const span = t.at(300 + beat * 140, 1000);
  return (
    <div
      style={{
        fontFamily: displayFont(theme),
        fontWeight: displayWeight(theme),
        fontSize,
        lineHeight: LEADING.numeral,
        letterSpacing: '-0.015em',
        fontVariantNumeric: 'lining-nums tabular-nums',
        whiteSpace: 'nowrap',
        color: color ?? inkOn(theme, surface),
        ...style,
      }}
    >
      {countUp(frame, span, value, t.ease)}
    </div>
  );
};
