#!/usr/bin/env node
/**
 * Rank the archetypes against a brief.
 *
 *   node scripts/suggest-theme.mjs --run <runId>
 *   node scripts/suggest-theme.mjs --text "sourdough starter for beginners, warm and patient"
 *
 * "Pick the closest archetype by tone" was the least reproducible step in the
 * pipeline: ten options, no method, and no record of why one was chosen. This
 * scores each archetype's own `tone` words against the brief and prints the top
 * three with the words that earned them, so the choice can be argued with.
 *
 * It is a starting point, not a verdict — the ranking is printed, never applied.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(__dirname, '..');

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

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};

/** Archetype key -> tone words, read from the source so it cannot drift. */
const ARCHETYPES = (() => {
  const src = fs.readFileSync(path.join(appRoot, 'src', 'theme', 'archetypes.ts'), 'utf8');
  const out = [];
  const re = /^ {2}(\w+): \{\n\s*key: '\w+',\n\s*name: '([^']+)',\n\s*tone: \[([^\]]+)\]/gm;
  let m;
  while ((m = re.exec(src))) {
    out.push({
      key: m[1],
      name: m[2],
      tone: [...m[3].matchAll(/'([^']+)'/g)].map((x) => x[1]),
    });
  }
  if (!out.length) throw new Error('Could not parse archetypes — suggester cannot run');
  return out;
})();

/**
 * Words that pull toward an archetype without being its literal tone word.
 * Deliberately short: this is a nudge, not a taxonomy, and a long list would
 * turn a transparent heuristic into an opaque one.
 */
const ASSOCIATIONS = {
  instrument: ['api', 'code', 'latency', 'deploy', 'engineer', 'devtool', 'benchmark', 'systems'],
  broadside: ['argue', 'argument', 'essay', 'polemic', 'politics', 'ballot', 'campaign', 'stance'],
  riso: ['indie', 'game', 'zine', 'launch', 'fun', 'weird', 'meme', 'community'],
  terrace: ['food', 'bread', 'garden', 'sleep', 'slow', 'home', 'ritual', 'care', 'recipe'],
  blueprint: ['pricing', 'migration', 'saas', 'b2b', 'governance', 'compliance', 'process', 'rollout'],
  aperture: ['brief', 'studio', 'brand', 'portfolio', 'typography', 'restraint', 'craft'],
  clinic: ['sleep', 'diet', 'trial', 'study', 'patient', 'symptom', 'clinical', 'dose'],
  track: ['run', 'marathon', 'lift', 'training', 'pace', 'race', 'gym', 'interval'],
  atlas: ['grid', 'energy', 'emissions', 'housing', 'census', 'chart', 'dataset', 'policy'],
  gallery: ['museum', 'exhibition', 'artist', 'poem', 'archive', 'curator', 'collection'],
};

const STOP = new Set(
  'the a an and or of to for in on with how why what when your you we our is are be this that it as at from by'.split(' ')
);

const tokens = (text) =>
  String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.has(w));

/** Crude but honest stemming: enough to match "training" against "train". */
const stem = (w) => w.replace(/(ing|ers|er|ed|es|s)$/, '');

const score = (words) => {
  const stems = new Set(words.map(stem));
  return ARCHETYPES.map((a) => {
    const hits = [];
    for (const tone of a.tone) {
      if (stems.has(stem(tone))) hits.push({ word: tone, weight: 3 });
    }
    for (const assoc of ASSOCIATIONS[a.key] ?? []) {
      if (stems.has(stem(assoc))) hits.push({ word: assoc, weight: 2 });
    }
    return { ...a, hits, points: hits.reduce((n, h) => n + h.weight, 0) };
  }).sort((x, y) => y.points - x.points);
};

const main = () => {
  const runId = arg('run');
  const text = arg('text');

  let source = text;
  if (!source && runId) {
    const briefPath = path.join(resolveRunsRoot(process.argv), runId, 'brief.json');
    if (!fs.existsSync(briefPath)) {
      console.error(`Not found: ${briefPath}`);
      process.exit(2);
    }
    const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
    source = [brief.topic, brief.goal, brief.audience, brief.tone, brief.content, brief.notes]
      .flat()
      .filter(Boolean)
      .join(' ');
  }
  if (!source) {
    console.error('Usage: node scripts/suggest-theme.mjs --run <runId> | --text "<brief>"');
    process.exit(2);
  }

  const ranked = score(tokens(source));
  const top = ranked.slice(0, 3);

  if (!top[0].points) {
    console.log(
      '\nNo archetype matched the brief on tone.\nThat usually means the brief is written in abstractions — say what the thing IS,\nnot what it achieves. Falling back to the full list:\n'
    );
    ARCHETYPES.forEach((a) => console.log(`  ${a.key.padEnd(11)} ${a.tone.join(', ')}`));
    return;
  }

  console.log('\nSuggested archetypes\n');
  top.forEach((a, i) => {
    const why = a.hits.length ? a.hits.map((h) => h.word).join(', ') : 'no direct matches';
    console.log(`  ${i + 1}. ${a.name.padEnd(11)} ${String(a.points).padStart(2)} pts   ${why}`);
  });
  console.log(
    `\n  Runner-up spread: ${top[0].points - (top[1]?.points ?? 0)} pts. A narrow gap means the brief\n  reads two ways — pick on the audience, not on the score.\n`
  );
};

main();
