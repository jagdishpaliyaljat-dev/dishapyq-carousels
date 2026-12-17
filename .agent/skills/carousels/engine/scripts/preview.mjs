#!/usr/bin/env node
/**
 * Design review harness. Renders a settled still for every template role (and
 * optionally every archetype) so the compositions can be judged as posters
 * before spending minutes on video.
 *
 *   node scripts/preview.mjs                       # 14 roles, instrument
 *   node scripts/preview.mjs --archetype riso      # 14 roles, one archetype
 *   node scripts/preview.mjs --matrix              # every role x every archetype
 *   node scripts/preview.mjs --role stat --frame 40
 *   node scripts/preview.mjs --matrix --invert     # every slide on its negative
 *   node scripts/preview.mjs --matrix --statement  # the stripped-back density
 */

import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { roleFixtures, sampleThemes } from './fixtures.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const entry = path.join(root, 'src', 'index.ts');

const args = process.argv.slice(2);
const flag = (name, fallback = undefined) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] ?? true : fallback;
};

const outDir = path.join(root, 'preview');
const DURATION = 120;

const main = async () => {
  const matrix = args.includes('--matrix');
  // the two per-slide levers, previewable without authoring a plan
  const invert = args.includes('--invert');
  const statement = args.includes('--statement');
  const onlyRole = flag('role');
  const archetypeKey = flag('archetype', 'instrument');
  const frameArg = flag('frame');

  fs.mkdirSync(outDir, { recursive: true });

  console.log('Bundling…');
  const serveUrl = await bundle({ entryPoint: entry, onProgress: () => {} });

  const themes = matrix
    ? sampleThemes
    : [sampleThemes.find((t) => t.archetype === archetypeKey) ?? sampleThemes[0]];

  const fixtures = onlyRole ? roleFixtures.filter((f) => f.role === onlyRole) : roleFixtures;
  if (!fixtures.length) throw new Error(`No fixture for role "${onlyRole}"`);

  let n = 0;
  for (const theme of themes) {
    for (const [i, fixture] of fixtures.entries()) {
      const slide = {
        index: i + 1,
        beat: fixture.beat,
        role: fixture.role,
        copy: fixture.copy,
        props: fixture.props,
        durationInFrames: DURATION,
        ...(invert ? { invert: true } : null),
        ...(statement ? { density: 'statement' } : null),
      };
      const inputProps = { slide, theme, totalSlides: fixtures.length };

      const composition = await selectComposition({ serveUrl, id: 'slide', inputProps });
      // settled frame: past every entrance, inside the still-poster window
      const frame = frameArg ? Number(frameArg) : DURATION - 12;
      const suffix = `${invert ? '-inv' : ''}${statement ? '-stmt' : ''}`;
      const file = path.join(
        outDir,
        `${theme.archetype}-${String(i + 1).padStart(2, '0')}-${fixture.role}${suffix}.png`
      );

      await renderStill({
        composition: { ...composition, durationInFrames: DURATION },
        serveUrl,
        output: file,
        inputProps,
        frame,
        imageFormat: 'png',
        chromiumOptions: { gl: 'angle' },
      });
      n++;
      console.log(`  ${path.basename(file)}`);
    }
  }
  console.log(`\n${n} stills -> ${outDir}`);
};

main().catch((err) => {
  console.error('\nPreview failed:', err.message);
  process.exit(1);
});
