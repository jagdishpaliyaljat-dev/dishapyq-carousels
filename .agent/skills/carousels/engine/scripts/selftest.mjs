#!/usr/bin/env node
/**
 * Self-test for the design system. Checks the things that are checkable without
 * a browser, so claims about the system are verified rather than asserted:
 *
 *   1. every archetype palette clears WCAG AA on the pairs that actually exist
 *   2. every role has a template, a route, a validator contract and a fixture
 *   3. every font an archetype names is in the registry
 *   4. the reference fixture copy sits inside its own word budgets
 *   5. the gate accepts a good plan and rejects each class of bad plan
 *
 * Visual correctness is not testable here — that is what scripts/preview.mjs and
 * looking at the frames are for.
 *
 *   node scripts/selftest.mjs
 */

import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { roleFixtures } from './fixtures.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(__dirname, '..');
const runsRoot = path.join(os.tmpdir(), 'carousels-selftest'); // never touches a user's runs
fs.mkdirSync(runsRoot, { recursive: true });

const read = (rel) => fs.readFileSync(path.join(appRoot, rel), 'utf8');

let failures = 0;
let total = 0;
const check = (name, ok, detail = '') => {
  total++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

/* ── shared parsing (same approach the gate uses) ────────────────────── */

const parseStringArray = (src, name) => {
  const m = new RegExp(`${name}\\s*=\\s*\\[([\\s\\S]*?)\\]`).exec(src);
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [];
};

const typesSrc = read('src/types.ts');
const ROLES = parseStringArray(typesSrc, 'TEMPLATE_ROLES');
const ARCHETYPE_KEYS = parseStringArray(typesSrc, 'ARCHETYPE_KEYS');

const luminance = (hex) => {
  const m = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) throw new Error(`bad hex ${hex}`);
  const [r, g, b] = [1, 2, 3]
    .map((i) => parseInt(m[i], 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const archSrc = read('src/theme/archetypes.ts');
const archetypes = {};
for (const key of ARCHETYPE_KEYS) {
  const start = archSrc.indexOf(`key: '${key}'`);
  const slice = archSrc.slice(start, archSrc.indexOf('\n  },', start));
  const grab = (f) => {
    const m = new RegExp(`${f}:\\s*'([^']+)'`).exec(slice);
    return m ? m[1] : null;
  };
  archetypes[key] = {
    field: grab('field'),
    fieldInk: grab('fieldInk'),
    block: grab('block'),
    blockInk: grab('blockInk'),
    accent: grab('accent'),
    accentInk: grab('accentInk'),
    quiet: grab('quiet'),
    emphasis: grab('emphasis'),
    emphasisStyle: grab('emphasisStyle'),
    fonts: [...slice.matchAll(/family:\s*'([^']+)'/g)].map((m) => m[1]),
  };
}

/* ── 1. contrast ─────────────────────────────────────────────────────── */

console.log('\ncontrast (WCAG AA on the pairs that exist)');
for (const [key, a] of Object.entries(archetypes)) {
  const pairs = [
    ['fieldInk:field', a.fieldInk, a.field, 4.5],
    ['blockInk:block', a.blockInk, a.block, 4.5],
    ['accentInk:accent', a.accentInk, a.accent, 4.5],
    ['quiet:field', a.quiet, a.field, 3],
    ['block:field', a.block, a.field, 3],
    a.emphasisStyle === 'tint'
      ? ['emphasis:field', a.emphasis, a.field, 4.5]
      : // marker style uses inkFor(), i.e. whichever ink reads better on the accent
        [
          'markerInk:accent',
          contrast(a.fieldInk, a.accent) >= contrast(a.accentInk, a.accent) ? a.fieldInk : a.accentInk,
          a.accent,
          4.5,
        ],
  ];
  const results = pairs.map(([label, fg, bg, min]) => {
    const r = contrast(fg, bg);
    return { label, r, ok: r >= min, min };
  });
  const bad = results.filter((r) => !r.ok);
  check(
    key.padEnd(11),
    bad.length === 0,
    bad.length
      ? bad.map((b) => `${b.label} ${b.r.toFixed(2)}:1 < ${b.min}`).join('; ')
      : results.map((r) => `${r.r.toFixed(1)}`).join(' ')
  );
}

/* ── 2. role coverage ────────────────────────────────────────────────── */

console.log('\nrole coverage');
const routeSrc = read('src/compositions/SlideComposition.tsx');
const gateSrc = read('scripts/validate-plan.mjs');
const fixtureRoles = new Set(roleFixtures.map((f) => f.role));

check('14 roles declared', ROLES.length === 14, `${ROLES.length}`);
for (const role of ROLES) {
  const routed = new RegExp(`(?:'${role}'|\\b${role}\\b)\\s*:`).test(routeSrc);
  const contracted = gateSrc.includes(`'${role}':`) || new RegExp(`\\n  ${role}: \\{`).test(gateSrc);
  const fixtured = fixtureRoles.has(role);
  check(
    role.padEnd(14),
    routed && contracted && fixtured,
    [!routed && 'no route', !contracted && 'no gate contract', !fixtured && 'no fixture']
      .filter(Boolean)
      .join(', ')
  );
}

/* ── 3. fonts ────────────────────────────────────────────────────────── */

console.log('\nfonts');
const regSrc = read('src/theme/fontRegistry.ts');
const registryBody = /export const registry[^=]*=\s*\{([\s\S]*?)\n\};/.exec(regSrc)[1];
const registryKeys = [...registryBody.matchAll(/^\s*(?:'([^']+)'|([A-Za-z][\w]*))\s*:/gm)].map(
  (m) => m[1] ?? m[2]
);
const deferredBody = /export const deferred\b[^\n]*=\s*\{([\s\S]*?)\n\};/.exec(regSrc)[1];
const deferredKeys = [...deferredBody.matchAll(/^ {2}(?:'([^']+)'|([A-Za-z][\w]*))\s*:/gm)].map(
  (m) => m[1] ?? m[2]
);
const imported = [...regSrc.matchAll(/@remotion\/google-fonts\/(\w+)/g)].map((m) => m[1]);
check('registry non-empty', registryKeys.length > 0, `${registryKeys.length} families`);
check(
  'every family has an import',
  imported.length === registryKeys.length + deferredKeys.length,
  `${imported.length} imports / ${registryKeys.length} eager + ${deferredKeys.length} deferred`
);
check(
  'deferred faces are not eagerly loaded',
  // a deferred entry must be a thunk — calling loadFont at module scope would
  // download several megabytes of CJK on every latin render
  deferredKeys.every((k) =>
    new RegExp(`(?:'${k.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&')}'|\\b${k}\\b)\\s*:\\s*\\(\\)\\s*=>`).test(
      deferredBody
    )
  ),
  'every deferred font must be a () => string thunk'
);
for (const [key, a] of Object.entries(archetypes)) {
  const missing = a.fonts.filter((f) => !registryKeys.includes(f));
  check(`${key} fonts`.padEnd(20), missing.length === 0, missing.join(', '));
}
check(
  'no font shorthand leaks into fontFamily',
  !/fontFamily:\s*`\$\{[^}]*weight/.test(read('src/theme/resolveTheme.ts')),
  'resolveTheme must return a family name only'
);

/* ── 4. fixture copy inside budgets ──────────────────────────────────── */

console.log('\nreference fixtures within word budgets');
const tmpRun = 'selftest-fixtures';
const tmpDir = path.join(runsRoot, tmpRun);
fs.mkdirSync(tmpDir, { recursive: true });

const asSlide = (fixture, index) => ({
  index,
  beat: fixture.beat,
  role: fixture.role,
  copy: fixture.copy,
  props: fixture.props,
});

// the gate requires hook first and cta last, so test the middle roles in chunks
const middle = roleFixtures.filter((f) => f.role !== 'hook' && f.role !== 'cta');
const hook = roleFixtures.find((f) => f.role === 'hook');
const cta = roleFixtures.find((f) => f.role === 'cta');
const chunks = [];
for (let i = 0; i < middle.length; i += 6) chunks.push(middle.slice(i, i + 6));

const runGate = (plan, extraArgs = []) => {
  fs.writeFileSync(path.join(tmpDir, 'slideplan.json'), JSON.stringify(plan, null, 2));
  try {
    const out = execFileSync(
      process.execPath,
      [path.join(appRoot, 'scripts', 'validate-plan.mjs'), '--run', tmpRun, '--runs-dir', runsRoot, ...extraArgs],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );
    return { code: 0, out };
  } catch (e) {
    return { code: e.status ?? 1, out: (e.stdout ?? '') + (e.stderr ?? '') };
  }
};

const theme = { name: 'selftest', archetype: 'instrument', motion: { personality: 'snappy', tempo: 1 } };

/**
 * These chunks are arbitrary role orders, not real arcs, so they legitimately
 * trip the arc-ordering warnings. What is being tested here is the copy: only
 * word-budget warnings count as a failure.
 */
const budgetWarnings = (out) =>
  (out.match(/^\s+! .*$/gm) ?? []).filter((w) => /\bwords\b/.test(w));

chunks.forEach((chunk, ci) => {
  const slides = [hook, ...chunk, cta].map((f, i) => asSlide(f, i + 1));
  const res = runGate({ runId: tmpRun, arcName: 'selftest', theme, slides });
  const warnings = budgetWarnings(res.out);
  check(
    `chunk ${ci + 1} (${chunk.map((c) => c.role).join(', ')})`,
    res.code === 0 && warnings.length === 0,
    res.code !== 0
      ? res.out.trim().split('\n').slice(-3).join(' / ')
      : warnings.length
      ? warnings.join(' / ').trim()
      : ''
  );
});

/* ── 5. the gate rejects bad plans ───────────────────────────────────── */

console.log('\ngate rejects');
const goodSlides = [hook, ...middle.slice(0, 4), cta].map((f, i) => asSlide(f, i + 1));

const rejects = [
  [
    'unknown role',
    { runId: tmpRun, arcName: 'x', theme, slides: goodSlides.map((s, i) => (i === 2 ? { ...s, role: 'DataProof' } : s)) },
    'unknown role',
  ],
  [
    'missing required prop',
    {
      runId: tmpRun,
      arcName: 'x',
      theme,
      slides: goodSlides.map((s) => (s.role === 'cta' ? { ...s, props: { headline: 'Go' } } : s)),
    },
    'props.action is required',
  ],
  [
    'unreadable palette override',
    {
      runId: tmpRun,
      arcName: 'x',
      theme: { ...theme, paletteOverrides: { fieldInk: '#1a2233' } },
      slides: goodSlides,
    },
    'Contrast',
  ],
  [
    'non-hex palette override',
    {
      runId: tmpRun,
      arcName: 'x',
      theme: { ...theme, paletteOverrides: { field: 'linear-gradient(135deg, #7c3aed, #5b21b6)' } },
      slides: goodSlides,
    },
    'must be a 6-digit hex',
  ],
  [
    'unknown archetype',
    { runId: tmpRun, arcName: 'x', theme: { ...theme, archetype: 'neo-brutalist' }, slides: goodSlides },
    'is unknown',
  ],
  [
    'wrong bookends',
    { runId: tmpRun, arcName: 'x', theme, slides: [...goodSlides].reverse().map((s, i) => ({ ...s, index: i + 1 })) },
    'must be the hook',
  ],
  [
    'too few slides',
    { runId: tmpRun, arcName: 'x', theme, slides: goodSlides.slice(0, 2) },
    'must be 4–10',
  ],
  [
    'copy far past budget',
    {
      runId: tmpRun,
      arcName: 'x',
      theme,
      slides: goodSlides.map((s) =>
        s.role === 'insight'
          ? { ...s, props: { ...s.props, headline: 'word '.repeat(60).trim() } }
          : s
      ),
    },
    'far past',
  ],
  [
    'tempo out of range',
    { runId: tmpRun, arcName: 'x', theme: { ...theme, motion: { personality: 'snappy', tempo: 2 } }, slides: goodSlides },
    'outside the supported',
  ],
  [
    'tempoScale out of range',
    {
      runId: tmpRun,
      arcName: 'x',
      theme,
      slides: goodSlides.map((s, i) => (i === 1 ? { ...s, tempoScale: 1.9 } : s)),
    },
    'tempoScale must be',
  ],
  [
    'statement density on a structural role',
    {
      runId: tmpRun,
      arcName: 'x',
      theme,
      slides: goodSlides.map((s) => (s.role === 'listicle-item' ? { ...s, density: 'statement' } : s)),
    },
    'only applies to',
  ],
  [
    'duplicate hook',
    {
      runId: tmpRun,
      arcName: 'x',
      theme,
      slides: goodSlides.map((s, i) => (i === 2 ? { ...hook, index: 3 } : s)),
    },
    'only slide 1 may be the hook',
  ],
  [
    'unknown output format',
    { runId: tmpRun, arcName: 'x', format: 'gif', theme, slides: goodSlides },
    'plan.format "gif" must be one of',
  ],
  [
    'font outside the registry',
    { runId: tmpRun, arcName: 'x', theme: { ...theme, fonts: { display: 'Comic Sans MS' } }, slides: goodSlides },
    'is not in the font registry',
  ],
  [
    'bad text direction',
    { runId: tmpRun, arcName: 'x', theme: { ...theme, direction: 'sideways' }, slides: goodSlides },
    'must be "ltr" or "rtl"',
  ],
  [
    'brand accent not hex',
    { runId: tmpRun, arcName: 'x', theme: { ...theme, brand: { accent: 'tomato' } }, slides: goodSlides },
    'must be a 6-digit hex',
  ],
  [
    '--strict promotes warnings',
    { runId: tmpRun, arcName: 'x', theme, slides: goodSlides },
    'treated as errors',
    ['--strict'],
  ],
];

for (const [name, plan, expect, extraArgs = []] of rejects) {
  const res = runGate(plan, extraArgs);
  check(name.padEnd(28), res.code !== 0 && res.out.includes(expect), res.code === 0 ? 'accepted a bad plan' : '');
}

/* ── 6. the arc rules warn without blocking ──────────────────────────── */

console.log('\narc rules warn');
const stat = roleFixtures.find((f) => f.role === 'stat');
const testimonial = roleFixtures.find((f) => f.role === 'testimonial');
const timeline = roleFixtures.find((f) => f.role === 'timeline');
const insight = roleFixtures.find((f) => f.role === 'insight');

const warnsWith = (slides, needle) => {
  const res = runGate({ runId: tmpRun, arcName: 'x', theme, slides: slides.map((f, i) => asSlide(f, i + 1)) });
  return res.code === 0 && res.out.includes(needle);
};

check(
  'evidence on slide 2'.padEnd(28),
  warnsWith([hook, stat, insight, testimonial, timeline, cta], 'number without a subject')
);
check(
  'voice before number'.padEnd(28),
  warnsWith([hook, insight, timeline, testimonial, stat, cta], 'a voice before a number')
);
check(
  'structural slide too early'.padEnd(28),
  warnsWith([hook, timeline, insight, stat, testimonial, cta], 'back half')
);
check(
  'no tonal break'.padEnd(28),
  warnsWith([hook, insight, stat, testimonial, timeline, cta], 'No tonal break')
);
check(
  'stills format accepted'.padEnd(28),
  (() => {
    const res = runGate({ runId: tmpRun, arcName: 'x', format: 'stills', theme, slides: goodSlides });
    if (res.code !== 0) return false;
    // the renderer reads the format from the resolved plan, not the flag
    const resolved = JSON.parse(
      fs.readFileSync(path.join(tmpDir, 'slideplan.resolved.json'), 'utf8')
    );
    return resolved.format === 'stills';
  })()
);
check(
  'format defaults to video'.padEnd(28),
  (() => {
    const res = runGate({ runId: tmpRun, arcName: 'x', theme, slides: goodSlides });
    if (res.code !== 0) return false;
    const resolved = JSON.parse(
      fs.readFileSync(path.join(tmpDir, 'slideplan.resolved.json'), 'utf8')
    );
    return resolved.format === 'video';
  })()
);
check(
  'brand kit + rtl accepted'.padEnd(28),
  (() => {
    const res = runGate({
      runId: tmpRun,
      arcName: 'x',
      theme: {
        ...theme,
        direction: 'rtl',
        brand: { accent: '#2F6F4E', wordmark: 'Northwind' },
        fonts: { display: 'Noto Sans', body: 'Noto Sans', utility: 'Noto Sans' },
      },
      slides: [hook, insight, stat, testimonial, timeline, cta].map((f, i) => asSlide(f, i + 1)),
    });
    return res.code === 0;
  })()
);
check(
  'invert keeps it passing'.padEnd(28),
  (() => {
    const slides = [hook, insight, stat, testimonial, timeline, cta].map((f, i) => asSlide(f, i + 1));
    slides[2].invert = true;
    const res = runGate({ runId: tmpRun, arcName: 'x', theme, slides });
    return res.code === 0 && !res.out.includes('No tonal break');
  })()
);

const acceptGood = runGate({ runId: tmpRun, arcName: 'x', theme, slides: goodSlides });
check('accepts a good plan'.padEnd(28), acceptGood.code === 0, acceptGood.out.trim().split('\n').slice(-2).join(' / '));

fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(failures ? `\n${failures} of ${total} check(s) FAILED\n` : `\nall ${total} checks passed\n`);
process.exit(failures ? 1 : 0);
