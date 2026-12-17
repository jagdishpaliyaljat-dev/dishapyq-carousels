#!/usr/bin/env node
/**
 * Validation gate. Nothing renders until a plan passes this.
 *
 * Every list this checks against is read out of the SOURCE at runtime — roles
 * and archetypes from src/types.ts, fonts from src/theme/fontRegistry.ts,
 * palettes from src/theme/archetypes.ts. An earlier version kept its own copies
 * and drifted; if parsing finds nothing, this script fails loudly rather than
 * validating against an empty list.
 *
 *   node scripts/validate-plan.mjs --run <runId> [--strict]
 *
 * Writes runs/<runId>/slideplan.resolved.json with per-slide durationInFrames.
 * --strict turns warnings into errors.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(__dirname, '..');
/**
 * Where run folders live. Resolution order:
 *   --runs-dir <path>  →  CAROUSEL_RUNS_DIR  →  ./runs next to the renderer
 * The last one is the repo-development default; the first two are what make the
 * tool usable when it is installed somewhere other than the project it serves.
 */
const resolveRunsRoot = (argv) => {
  const i = argv.indexOf('--runs-dir');
  if (i >= 0 && argv[i + 1]) return path.resolve(argv[i + 1]);
  if (process.env.CAROUSEL_RUNS_DIR) return path.resolve(process.env.CAROUSEL_RUNS_DIR);
  // developing inside the repo: keep using ./runs next to the engine
  const repoRuns = path.join(appRoot, '..', '..', '..', 'runs');
  if (fs.existsSync(repoRuns)) return repoRuns;
  // installed as a plugin: the engine lives in a cache dir nobody wants output in
  return path.join(process.cwd(), 'carousels');
};

const FPS = 30;
const SETTLE_SECONDS = 0.6;
const SLIDE_MIN = 4;
const SLIDE_MAX = 10; // Instagram's carousel cap

/* ── source-of-truth readers ─────────────────────────────────────────── */

const read = (rel) => fs.readFileSync(path.join(appRoot, rel), 'utf8');

const parseStringArray = (src, name) => {
  const m = new RegExp(`${name}\\s*=\\s*\\[([\\s\\S]*?)\\]`).exec(src);
  if (!m) throw new Error(`Could not find ${name} in source — validator cannot run`);
  const items = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  if (!items.length) throw new Error(`${name} parsed as empty — validator cannot run`);
  return items;
};

const typesSrc = read('src/types.ts');
const ROLES = parseStringArray(typesSrc, 'TEMPLATE_ROLES');
const ARCHETYPE_KEYS = parseStringArray(typesSrc, 'ARCHETYPE_KEYS');
const EXPORT_PRESETS = parseStringArray(typesSrc, 'EXPORT_PRESETS');

const PRESET_DIMS = {
  'ig-portrait': { width: 1080, height: 1350 },
  'x-square': { width: 1080, height: 1080 },
  'x-landscape': { width: 1200, height: 675 },
};

const FONTS = (() => {
  const src = read('src/theme/fontRegistry.ts');
  // both maps are legal font keys: `registry` loads at module scope, `deferred`
  // resolves on first use so a CJK weight is not downloaded by every render
  const keysIn = (name) => {
    // the type annotation on `deferred` contains "=>", so match to end of line
    const body = new RegExp(`export const ${name}\\b[^\\n]*=\\s*\\{([\\s\\S]*?)\\n\\};`).exec(src);
    if (!body) throw new Error(`Could not parse the "${name}" font map`);
    return [...body[1].matchAll(/^ {2}(?:'([^']+)'|([A-Za-z][\w]*))\s*:/gm)].map((m) => m[1] ?? m[2]);
  };
  const keys = [...keysIn('registry'), ...keysIn('deferred')];
  if (!keys.length) throw new Error('Font registry parsed as empty');
  return keys;
})();

/** Per-archetype semantic palette + emphasis, read from archetypes.ts. */
const ARCHETYPES = (() => {
  const src = read('src/theme/archetypes.ts');
  const out = {};
  for (const key of ARCHETYPE_KEYS) {
    const start = src.indexOf(`key: '${key}'`);
    if (start === -1) throw new Error(`Archetype ${key} not found in archetypes.ts`);
    const slice = src.slice(start, src.indexOf('\n  },', start));
    const grab = (field) => {
      const m = new RegExp(`${field}:\\s*'([^']+)'`).exec(slice);
      return m ? m[1] : null;
    };
    const palette = {};
    for (const role of ['field', 'fieldInk', 'block', 'blockInk', 'accent', 'accentInk', 'quiet']) {
      const v = grab(role);
      if (!v) throw new Error(`Archetype ${key} is missing palette role "${role}"`);
      palette[role] = v;
    }
    out[key] = {
      palette,
      emphasis: grab('emphasis'),
      emphasisStyle: grab('emphasisStyle'),
      display: grab('family'),
    };
  }
  return out;
})();

/* ── contrast (mirrors src/theme/contrast.ts) ────────────────────────── */

const luminance = (hex) => {
  const m = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) throw new Error(`Invalid hex colour: ${hex}`);
  const [r, g, b] = [1, 2, 3]
    .map((i) => parseInt(m[i], 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/* ── per-role contract ───────────────────────────────────────────────── */

/**
 * baseSeconds — floor for the role, from how much there is to take in
 * words       — soft budget; past it the slide still fits (type auto-scales) but
 *               the composition stops feeling composed
 * requires    — props the template needs to be itself
 * beats       — entrance steps, used to check the clip can settle before it ends
 */
const CONTRACT = {
  hook: { baseSeconds: 3.4, words: [3, 20], requires: ['headline'], beats: 4 },
  context: { baseSeconds: 4.6, words: [18, 46], requires: ['headline', 'body'], beats: 6 },
  insight: { baseSeconds: 4.0, words: [4, 22], requires: ['headline'], beats: 5 },
  'listicle-item': { baseSeconds: 4.2, words: [6, 30], requires: ['headline'], beats: 5 },
  stat: { baseSeconds: 4.8, words: [4, 30], requires: ['value', 'label'], beats: 5 },
  quote: { baseSeconds: 5.0, words: [8, 34], requires: ['quote'], beats: 5 },
  'before-after': { baseSeconds: 5.2, words: [10, 40], requires: ['before', 'after'], beats: 8 },
  step: { baseSeconds: 4.2, words: [6, 30], requires: ['headline'], beats: 5 },
  cta: { baseSeconds: 4.6, words: [4, 26], requires: ['headline', 'action'], beats: 5 },
  comparison: { baseSeconds: 5.2, words: [10, 40], requires: ['left', 'right'], beats: 8 },
  testimonial: { baseSeconds: 5.0, words: [8, 34], requires: ['quote'], beats: 6 },
  'stat-grid': { baseSeconds: 4.6, words: [4, 28], requires: ['stats'], beats: 6 },
  timeline: { baseSeconds: 5.4, words: [10, 44], requires: ['events'], beats: 8 },
  spotlight: { baseSeconds: 5.0, words: [8, 36], requires: ['subject', 'callouts'], beats: 7 },
  'mcq-question': { baseSeconds: 4.5, words: [6, 65], requires: ['question', 'options'], beats: 5 },
  'mcq-answer': { baseSeconds: 4.5, words: [6, 75], requires: ['answerText', 'explanation'], beats: 5 },
};

/**
 * Roles that can be stripped to a statement. The rest are structural — a
 * timeline with its events removed is not a bolder timeline, it is nothing.
 */
const STATEMENT_ROLES = new Set(['hook', 'insight', 'quote', 'cta']);
/**
 * A statement slide is one thought at poster scale. The budget counts the
 * eyebrow and the attribution too, which is why it is 14 rather than the ten
 * the headline itself should be — a quote still needs someone to have said it.
 */
const STATEMENT_MAX_WORDS = 14;
/** Roles that can carry a duotoned image plane. */
const IMAGE_ROLES = new Set(['hook', 'spotlight']);

const missingContracts = ROLES.filter((r) => !CONTRACT[r]);
if (missingContracts.length) {
  throw new Error(`No contract defined for role(s): ${missingContracts.join(', ')}`);
}

/**
 * Props a statement slide stops rendering. The budget has to match what the
 * template actually draws, or a slide gets charged for copy nobody sees.
 */
const STATEMENT_DROPS = {
  hook: ['kicker'],
  insight: ['note'],
  cta: ['note'],
  quote: ['role'],
};

/** Text that actually reaches the screen, for word budgets. */
const onScreenText = (slide) => {
  const props = slide.props ?? {};
  const dropped = slide.density === 'statement' ? STATEMENT_DROPS[slide.role] ?? [] : [];
  const parts = [];
  const push = (v) => {
    if (typeof v === 'string') parts.push(v);
    else if (Array.isArray(v)) v.forEach(push);
    else if (v && typeof v === 'object') Object.values(v).forEach(push);
  };
  for (const [key, value] of Object.entries(props)) {
    if (['fill', 'heroIndex', 'rating', 'index', 'total', 'step'].includes(key)) continue;
    if (dropped.includes(key)) continue;
    if (key === 'image') continue;
    push(value);
  }
  if (!parts.length) parts.push(slide.copy ?? '');
  return parts.join(' ');
};

const wordCount = (text) => text.replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;

/* ── duration ────────────────────────────────────────────────────────── */

/**
 * Reading pace for large kinetic type. Faster than prose because the type is
 * huge and staggered in; slower than silent reading because each word arrives.
 * The cap matters more than the pace: past ~6.5s a looping slide reads as dead
 * air, so long copy is a signal to split the slide, not to stretch the clip.
 */
const WORDS_PER_SECOND = 4.0;

const resolveDuration = (words, contract, tempo, density) => {
  const reading = words / WORDS_PER_SECOND + 1.0;
  const entrance = (contract.beats * 0.14 + 0.7) / tempo + SETTLE_SECONDS;
  // a statement slide has almost nothing to read, so its length is dwell, not
  // reading time — it holds so the eye has somewhere to rest in the set
  const floor = density === 'statement' ? contract.baseSeconds * 0.82 + 0.6 : contract.baseSeconds;
  const seconds = Math.min(Math.max(floor, reading, entrance), floor + 1.6);
  const rounded = Math.round(seconds * 10) / 10;
  return { seconds: rounded, frames: Math.round(rounded * FPS), entrance };
};

/* ── run ─────────────────────────────────────────────────────────────── */

/* ── arc ─────────────────────────────────────────────────────────────── */

/** Roles whose repetition is the point — they are numbered members of one list. */
const SERIAL_ROLES = new Set(['listicle-item', 'step']);
/** Roles that only land once the reader is invested. */
const LATE_ROLES = new Set(['spotlight', 'timeline', 'comparison']);
const EVIDENCE_ROLES = new Set(['stat', 'stat-grid']);

/**
 * The ordering rules in references/story-arcs.md, enforced instead of merely
 * documented. A carousel is one argument; these are the ways the argument comes
 * apart. All are warnings by default and errors under --strict, because a
 * deliberate violation is a legitimate editorial choice and a silent one is not.
 */
const checkArc = (slides, errors, warnings) => {
  const roles = slides.map((s) => s?.role);

  roles.forEach((role, i) => {
    const n = i + 1;
    const where = `Slide ${n} (${role})`;

    if (i > 0 && role === 'hook') errors.push(`${where}: only slide 1 may be the hook`);
    if (i < roles.length - 1 && role === 'cta') {
      errors.push(`${where}: only the last slide may be the cta`);
    }

    if (i > 0 && role === roles[i - 1] && !SERIAL_ROLES.has(role)) {
      warnings.push(
        `${where}: same role as slide ${n - 1}. Two identical compositions in a row read as one slide that failed to advance`
      );
    }

    if (EVIDENCE_ROLES.has(role) && n === 2) {
      warnings.push(
        `${where}: evidence on slide 2. A number before the reader knows what is being measured is a number without a subject`
      );
    }

    if (LATE_ROLES.has(role) && n <= Math.floor(roles.length / 2)) {
      warnings.push(
        `${where}: structural slides land in the back half — the reader has to care before they will read a ${role}`
      );
    }

    if (role === 'testimonial' && EVIDENCE_ROLES.has(roles[i + 1])) {
      warnings.push(
        `${where}: a voice before a number. The stat earns the credibility that the testimonial then makes human — swap them`
      );
    }
  });
};

/**
 * Variety checks. Not correctness — these are the difference between a designed
 * set and six slides that happen to share a palette.
 */
const checkVariety = (slides, warnings) => {
  const inverted = slides.filter((s) => s?.invert);
  if (inverted.length > 2) {
    warnings.push(
      `${inverted.length} inverted slides. Inversion is an accent; past two the set just looks like it changed its mind`
    );
  }
  slides.forEach((s, i) => {
    if (i > 0 && s?.invert && slides[i - 1]?.invert) {
      warnings.push(`Slides ${i} and ${i + 1} are both inverted — the contrast between them is lost`);
    }
  });

  const statements = slides.filter((s) => s?.density === 'statement');
  if (statements.length > 2) {
    warnings.push(
      `${statements.length} statement slides. A statement slide works because the others are dense`
    );
  }

  const counts = {};
  slides.forEach((s) => {
    if (s?.role) counts[s.role] = (counts[s.role] ?? 0) + 1;
  });
  for (const [role, n] of Object.entries(counts)) {
    if (n > 3 && !SERIAL_ROLES.has(role)) {
      warnings.push(`${role} appears ${n} times — the set will read as one template repeated`);
    }
  }

  if (slides.length >= 6 && !inverted.length && !statements.length) {
    warnings.push(
      'No tonal break in the set: every slide is full density on the same field. One `invert` or one `density: "statement"` slide is what makes a carousel look art-directed'
    );
  }
};

const finish = (errors, warnings, strict) => {
  if (errors.length) {
    console.error(`\nFAIL  ${errors.length} error(s):`);
    errors.forEach((e) => console.error(`  x ${e}`));
  }
  if (warnings.length) {
    console.error(`\n${warnings.length} warning(s):`);
    warnings.forEach((w) => console.error(`  ! ${w}`));
  }
  process.exit(1);
};

const main = () => {
  const args = process.argv.slice(2);
  const runId = args[args.indexOf('--run') + 1];
  const strict = args.includes('--strict');
  if (!runId || runId.startsWith('--')) {
    console.error('Usage: node scripts/validate-plan.mjs --run <runId> [--strict]');
    process.exit(2);
  }

  const runDir = path.join(resolveRunsRoot(process.argv), runId);
  const planPath = path.join(runDir, 'slideplan.json');
  if (!fs.existsSync(planPath)) {
    console.error(`Not found: ${planPath}`);
    process.exit(2);
  }

  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  const errors = [];
  const warnings = [];

  if (!plan.runId) errors.push('plan.runId is missing');

  /**
   * Output format. Recorded in the plan rather than passed as a flag, so a run
   * can be reproduced from its files and the handover lists the right ones.
   *   video  (default) one MP4 per slide plus a thumbnail
   *   stills            one lossless PNG per slide, no video rendered at all
   *   both              MP4s and PNGs
   */
  const FORMATS = ['video', 'stills', 'both'];
  if (plan.format !== undefined && !FORMATS.includes(plan.format)) {
    errors.push(`plan.format "${plan.format}" must be one of: ${FORMATS.join(', ')}`);
  }
  const preset = plan.preset ?? 'ig-portrait';
  if (!EXPORT_PRESETS.includes(preset)) {
    errors.push(`plan.preset "${preset}" must be one of: ${EXPORT_PRESETS.join(', ')}`);
  }
  if (!plan.arcName) warnings.push('plan.arcName is missing — record the story arc used');
  if (!Array.isArray(plan.slides) || !plan.slides.length) {
    errors.push('plan.slides is empty');
    finish(errors, warnings, strict);
  }

  /* theme */
  const theme = plan.theme ?? {};
  const archetype = ARCHETYPES[theme.archetype];
  if (!archetype) {
    errors.push(
      `theme.archetype "${theme.archetype}" is unknown. Available: ${ARCHETYPE_KEYS.join(', ')}`
    );
  }
  if (!theme.name) warnings.push('theme.name is missing');

  const tempo = theme.motion?.tempo ?? 1;
  if (tempo < 0.8 || tempo > 1.3) {
    errors.push(`theme.motion.tempo ${tempo} is outside the supported 0.8–1.3 range`);
  }
  const personality = theme.motion?.personality;
  if (!['snappy', 'measured', 'precise', 'gentle'].includes(personality)) {
    errors.push(
      `theme.motion.personality "${personality}" is not one of snappy, measured, precise, gentle`
    );
  }

  /* font substitution: brand faces and non-latin faces come through the same door */
  for (const [role, key] of Object.entries(theme.fonts ?? {})) {
    if (!FONTS.includes(key)) {
      errors.push(
        `theme.fonts.${role} "${key}" is not in the font registry. Available: ${FONTS.join(', ')}`
      );
    }
  }
  if (!['ltr', 'rtl', undefined].includes(theme.direction)) {
    errors.push(`theme.direction "${theme.direction}" must be "ltr" or "rtl"`);
  }
  if (theme.brand?.wordmark && theme.brand.wordmark.length > 18) {
    warnings.push(
      `theme.brand.wordmark is ${theme.brand.wordmark.length} characters — it shares the chrome line with the beat label and will crowd it`
    );
  }
  if (theme.brand?.accent && !/^#[0-9a-f]{6}$/i.test(theme.brand.accent)) {
    errors.push(`theme.brand.accent "${theme.brand.accent}" must be a 6-digit hex colour`);
  }

  /* palette: merged archetype + overrides, checked on the pairs that exist */
  if (archetype) {
    const palette = { ...archetype.palette, ...(theme.paletteOverrides ?? {}) };
    // a brand accent replaces the archetype's; its ink is derived at render time
    // from the same candidate list used here, so the pair below is what ships
    if (theme.brand?.accent && /^#[0-9a-f]{6}$/i.test(theme.brand.accent)) {
      palette.accent = theme.brand.accent;
      palette.accentInk =
        [palette.accentInk, palette.fieldInk, palette.blockInk, '#111111', '#FFFFFF'].find(
          (c) => contrast(c, palette.accent) >= 4.5
        ) ?? palette.accentInk;
    }
    let paletteWellFormed = true;
    for (const [role, value] of Object.entries(palette)) {
      if (!/^#[0-9a-f]{6}$/i.test(String(value))) {
        errors.push(`palette.${role} "${value}" must be a 6-digit hex colour`);
        paletteWellFormed = false;
      }
    }
    if (paletteWellFormed) {
      const pairs = [
        ['body text on the field', palette.fieldInk, palette.field, 4.5],
        ['text on the block plane', palette.blockInk, palette.block, 4.5],
        ['text on the accent plane', palette.accentInk, palette.accent, 4.5],
        ['quiet marks on the field', palette.quiet, palette.field, 3],
        ['block plane against the field', palette.block, palette.field, 3],
      ];
      if (archetype.emphasisStyle === 'tint') {
        pairs.push(['emphasis text on the field', archetype.emphasis, palette.field, 4.5]);
      }
      for (const [label, fg, bg, min] of pairs) {
        const ratio = contrast(fg, bg);
        if (ratio < min) {
          errors.push(
            `Contrast: ${label} is ${ratio.toFixed(2)}:1 (${fg} on ${bg}), needs ${min}:1`
          );
        }
      }

      /**
       * An inverted slide runs the composition on the block plane, which is not
       * the field the accent was chosen against. Ink pairs are symmetric under
       * the swap and already covered above; the accent is not.
       *
       * This is a warning, not an error: the renderer draws an edge on any plane
       * that falls below 3:1 against an inverted field, so the composition still
       * reads. The warning is here because a tint-like plane is a design change,
       * and the author should know it happened.
       */
      const inverted = (plan.slides ?? []).some((s) => s?.invert) || theme.invert;
      if (inverted) {
        const ratio = contrast(palette.accent, palette.block);
        if (ratio < 3) {
          warnings.push(
            `Inverted slides: the accent plane is ${ratio.toFixed(2)}:1 against the inverted field, so it will be outlined rather than reading as a solid block. Override the accent for this run if you want it to carry weight`
          );
        }
      }
    }
    if (archetype.display && !FONTS.includes(archetype.display)) {
      errors.push(
        `Archetype "${theme.archetype}" uses font "${archetype.display}", which is not in the registry`
      );
    }
  }

  /* slide count and bookends */
  const slides = plan.slides;
  const isMcqSet =
    slides.length === 2 &&
    slides[0]?.role === 'mcq-question' &&
    slides[1]?.role === 'mcq-answer';

  if (!isMcqSet) {
    if (slides.length < SLIDE_MIN || slides.length > SLIDE_MAX) {
      errors.push(`${slides.length} slides — must be ${SLIDE_MIN}–${SLIDE_MAX}`);
    }
    if (slides[0]?.role !== 'hook') errors.push('Slide 1 must be the hook');
    if (slides[slides.length - 1]?.role !== 'cta') errors.push('The last slide must be the cta');
  }

  checkArc(slides, errors, warnings);
  checkVariety(slides, warnings);

  /* per slide */
  const resolved = [];
  slides.forEach((slide, i) => {
    const n = i + 1;
    const where = `Slide ${n} (${slide.role ?? 'no role'})`;

    if (slide.index !== n) warnings.push(`${where}: index is ${slide.index}, expected ${n}`);
    if (!slide.beat) warnings.push(`${where}: no beat name — the chrome label will be empty`);

    const contract = CONTRACT[slide.role];
    if (!contract) {
      errors.push(`${where}: unknown role. Valid roles: ${ROLES.join(', ')}`);
      return;
    }

    const props = slide.props ?? {};
    for (const key of contract.requires) {
      const v = props[key];
      const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
      if (empty) errors.push(`${where}: props.${key} is required`);
    }

    if (slide.role === 'stat-grid' && Array.isArray(props.stats)) {
      if (props.stats.length < 3) {
        warnings.push(`${where}: ${props.stats.length} stats — the grid wants 3 or 4`);
      }
      props.stats.forEach((s, si) => {
        if (!s?.value || !s?.label) errors.push(`${where}: stats[${si}] needs value and label`);
      });
    }
    if (slide.role === 'timeline' && Array.isArray(props.events)) {
      props.events.forEach((e, ei) => {
        if (!e?.when || !e?.what) errors.push(`${where}: events[${ei}] needs when and what`);
      });
      if (props.events.length > 5) {
        warnings.push(`${where}: ${props.events.length} events — only the first 5 render`);
      }
    }
    for (const key of ['before', 'after', 'left', 'right', 'callouts']) {
      const list = props[key];
      if (Array.isArray(list) && list.length > 4) {
        warnings.push(`${where}: props.${key} has ${list.length} items — only 4 render`);
      }
    }
    if (props.rating !== undefined && (props.rating < 1 || props.rating > 5)) {
      errors.push(`${where}: props.rating must be 1–5`);
    }
    if (props.fill !== undefined && (props.fill <= 0 || props.fill > 1)) {
      errors.push(`${where}: props.fill must be between 0 and 1`);
    }

    /**
     * Images are opt-in and only two roles read them. Checking the file here
     * costs nothing; finding out at render time costs a bundle plus a browser.
     */
    if (props.image !== undefined) {
      if (!IMAGE_ROLES.has(slide.role)) {
        errors.push(
          `${where}: props.image is only read by ${[...IMAGE_ROLES].join(' and ')} — the other roles are typographic by design`
        );
      } else if (!props.image.src) {
        errors.push(`${where}: props.image needs a src`);
      } else if (!/^(https?:|data:)/.test(props.image.src)) {
        const onDisk = path.join(appRoot, 'public', props.image.src);
        if (!fs.existsSync(onDisk)) {
          errors.push(
            `${where}: props.image.src "${props.image.src}" is not in remotion-app/public/ (looked for ${path.relative(appRoot, onDisk)})`
          );
        }
      }
      if (props.image?.tone && !['block', 'accent'].includes(props.image.tone)) {
        errors.push(`${where}: props.image.tone must be "block" or "accent"`);
      }
    }

    if (slide.invert !== undefined && typeof slide.invert !== 'boolean') {
      errors.push(`${where}: invert must be true or false`);
    }
    if (slide.density !== undefined && !['full', 'statement'].includes(slide.density)) {
      errors.push(`${where}: density must be "full" or "statement"`);
    }
    if (slide.density === 'statement' && !STATEMENT_ROLES.has(slide.role)) {
      errors.push(
        `${where}: density "statement" only applies to ${[...STATEMENT_ROLES].join(', ')} — the other roles are structural and have nothing to strip back to`
      );
    }
    if (slide.tempoScale !== undefined) {
      if (typeof slide.tempoScale !== 'number' || slide.tempoScale < 0.8 || slide.tempoScale > 1.25) {
        errors.push(`${where}: tempoScale must be a number between 0.8 and 1.25`);
      }
    }

    const words = wordCount(onScreenText(slide));
    const [minW, maxW] = slide.density === 'statement'
      ? [contract.words[0], STATEMENT_MAX_WORDS]
      : contract.words;
    if (words < minW) {
      warnings.push(`${where}: ${words} words, thin for this template (aim for ${minW}–${maxW})`);
    } else if (words > maxW) {
      warnings.push(
        `${where}: ${words} words, over the ${maxW}-word budget — it will fit, but type shrinks and the composition loosens`
      );
    }
    if (words > maxW * 1.6) {
      errors.push(`${where}: ${words} words is far past the ${maxW}-word budget — split the slide`);
    }

    // per-slide pacing rides on top of the run tempo: a hook can snap while the
    // insight two slides later dwells, without changing the theme
    const slideTempo = tempo * (slide.tempoScale ?? 1);
    const { seconds, frames, entrance } = resolveDuration(words, contract, slideTempo, slide.density);
    if (seconds < entrance) {
      errors.push(
        `${where}: ${seconds}s is shorter than its ${entrance.toFixed(1)}s entrance + settle`
      );
    }

    resolved.push({
      ...slide,
      index: n,
      prevRole: slides[i - 1]?.role ?? null,
      nextRole: slides[i + 1]?.role ?? null,
      wordCount: words,
      durationSeconds: seconds,
      durationInFrames: frames,
    });
  });

  // --strict was previously accepted and ignored. Warnings are editorial
  // judgement calls, so they stay warnings by default and become blocking only
  // when someone asks for that — CI, mostly.
  if (strict && warnings.length) {
    errors.push(`--strict: ${warnings.length} warning(s) treated as errors`);
  }
  if (errors.length) finish(errors, warnings, strict);

  const dims = PRESET_DIMS[preset] ?? PRESET_DIMS['ig-portrait'];
  const totalFrames = resolved.reduce((a, s) => a + s.durationInFrames, 0);
  const out = {
    runId: plan.runId,
    arcName: plan.arcName,
    preset,
    format: plan.format ?? 'video',
    slideCount: resolved.length,
    theme,
    slides: resolved,
    resolution: { width: dims.width, height: dims.height, fps: FPS },
    validation: {
      validatedAt: new Date().toISOString(),
      totalDurationFrames: totalFrames,
      totalDurationSeconds: Math.round((totalFrames / FPS) * 10) / 10,
      warnings,
      checks: {
        rolesKnown: true,
        requiredPropsPresent: true,
        contrastAA: true,
        durationsSettle: true,
        slideCountInRange: true,
        bookends: true,
      },
    },
  };

  const outPath = path.join(runDir, 'slideplan.resolved.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');

  console.log(`\nPASS  ${resolved.length} slides, ${out.validation.totalDurationSeconds}s total`);
  resolved.forEach((s) =>
    console.log(
      `  ${String(s.index).padStart(2)}. ${s.role.padEnd(14)} ${String(s.wordCount).padStart(3)}w  ${s.durationSeconds}s`
    )
  );
  if (warnings.length) {
    console.log(`\n${warnings.length} warning(s):`);
    warnings.forEach((w) => console.log(`  ! ${w}`));
    if (strict) {
      console.log('\n--strict: warnings count as errors.');
      process.exit(1);
    }
  }
  console.log(`\nWrote ${path.relative(process.cwd(), outPath)}`);
};

main();
