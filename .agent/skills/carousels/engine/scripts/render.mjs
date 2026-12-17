#!/usr/bin/env node
/**
 * Render a validated plan to files, plus a manifest.
 *
 *   node scripts/render.mjs --run <runId> [--slide N] [--concurrency 2]
 *                           [--format video|stills|both]
 *
 * Three outputs, because not every carousel wants to be a video:
 *
 *   video   one MP4 per slide + a JPEG thumbnail        (default)
 *   stills  one lossless PNG per slide, no video at all
 *   both    the MP4s and the PNGs
 *
 * `stills` is not a degraded video export. Every clip is required to settle at
 * least 0.6s before it ends so the loop seam is invisible, which means the
 * settled frame is a composed poster rather than an arbitrary frame — the same
 * frame the video ends on. It also skips renderMedia entirely, so it is seconds
 * rather than minutes.
 *
 * The format comes from the plan (recorded, reproducible) and can be overridden
 * on the command line.
 *
 * Bundles once and reuses the serveUrl for every slide — bundling is the
 * expensive step.
 */

import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia, renderStill } from '@remotion/renderer';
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
const entryPoint = path.join(appRoot, 'src', 'index.ts');

const FPS = 30;
/** Still frame sits in the settled window: 0.4s before the end. */
const COVER_OFFSET_FRAMES = Math.round(FPS * 0.4);

const FORMATS = ['video', 'stills', 'both'];

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};

const main = async () => {
  const runId = arg('run');
  if (!runId) {
    console.error('Usage: node scripts/render.mjs --run <runId> [--slide N]');
    process.exit(2);
  }
  const onlySlide = arg('slide') ? Number(arg('slide')) : null;
  const concurrency = Number(arg('concurrency', '2'));

  const runDir = path.join(resolveRunsRoot(process.argv), runId);
  const planPath = path.join(runDir, 'slideplan.resolved.json');
  if (!fs.existsSync(planPath)) {
    console.error(
      `Not found: ${planPath}\nRun the gate first: node scripts/validate-plan.mjs --run ${runId}`
    );
    process.exit(2);
  }

  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));

  // the plan records the format so a run is reproducible; the flag overrides it
  const format = arg('format') ?? plan.format ?? 'video';
  if (!FORMATS.includes(format)) {
    console.error(`Unknown --format "${format}". Expected one of: ${FORMATS.join(', ')}`);
    process.exit(2);
  }
  const wantsVideo = format === 'video' || format === 'both';
  const wantsStills = format === 'stills' || format === 'both';

  const outDir = arg('out-dir')
    ? path.resolve(arg('out-dir'))
    : path.join(runDir, 'output');
  fs.mkdirSync(outDir, { recursive: true });

  const targets = onlySlide ? plan.slides.filter((s) => s.index === onlySlide) : plan.slides;
  if (!targets.length) {
    console.error(`Slide ${onlySlide} is not in the plan`);
    process.exit(2);
  }

  console.log(`Bundling…`);
  const started = Date.now();
  const serveUrl = await bundle({ entryPoint, onProgress: () => {} });

  const rendered = [];
  for (const slide of targets) {
    const inputProps = {
      slide,
      theme: plan.theme,
      totalSlides: plan.slideCount,
      preset: plan.preset ?? 'ig-portrait',
    };
    const composition = await selectComposition({ serveUrl, id: 'slide', inputProps });
    const name = String(slide.index).padStart(2, '0');
    const videoPath = path.join(outDir, `${name}.mp4`);
    // a deliverable still is lossless; a thumbnail for a video does not need to be
    const stillPath = path.join(outDir, wantsStills ? `${name}.png` : `${name}_cover.jpg`);
    // the settled frame: past every entrance, inside the still-poster window
    const settledFrame = Math.max(0, composition.durationInFrames - COVER_OFFSET_FRAMES);

    process.stdout.write(`  ${name}  ${slide.role} (${slide.durationSeconds}s) `);

    if (wantsVideo) {
      await renderMedia({
        composition,
        serveUrl,
        codec: 'h264',
        pixelFormat: 'yuv420p',
        outputLocation: videoPath,
        inputProps,
        concurrency,
        // silent by design — no audio track at all
        muted: true,
        chromiumOptions: { gl: 'angle' },
      });
    }

    await renderStill({
      composition,
      serveUrl,
      output: stillPath,
      inputProps,
      frame: settledFrame,
      ...(wantsStills
        ? { imageFormat: 'png' }
        : { imageFormat: 'jpeg', jpegQuality: 90 }),
      chromiumOptions: { gl: 'angle' },
    });

    const bytes = fs.statSync(wantsVideo ? videoPath : stillPath).size;
    console.log(`${(bytes / 1024).toFixed(0)} KB`);

    rendered.push({
      index: slide.index,
      role: slide.role,
      beat: slide.beat,
      // `file` is what you upload; `cover` is what a viewer shows as a poster
      file: wantsVideo ? `${name}.mp4` : path.basename(stillPath),
      still: wantsStills ? path.basename(stillPath) : null,
      cover: path.basename(stillPath),
      durationInFrames: slide.durationInFrames,
      durationSeconds: slide.durationSeconds,
      bytes,
      wordCount: slide.wordCount,
    });
  }

  // a partial re-render must not throw away the rest of the manifest
  const manifestPath = path.join(outDir, 'manifest.json');
  const previous = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : null;
  const bySlide = new Map((previous?.slides ?? []).map((s) => [s.index, s]));
  rendered.forEach((s) => bySlide.set(s.index, s));
  const slides = [...bySlide.values()].sort((a, b) => a.index - b.index);

  const manifest = {
    runId: plan.runId,
    renderedAt: new Date().toISOString(),
    arcName: plan.arcName,
    format,
    theme: { name: plan.theme?.name, archetype: plan.theme?.archetype },
    resolution: plan.resolution,
    audio: wantsVideo
      ? 'none — silent by design; motion carries the pacing'
      : 'n/a — static carousel',
    uploadOrder: slides.map((s) => s.file),
    ...(wantsVideo
      ? {
          totalDurationSeconds:
            Math.round(slides.reduce((a, s) => a + (s.durationSeconds ?? 0), 0) * 10) / 10,
        }
      : null),
    slides,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

  const elapsed = ((Date.now() - started) / 1000).toFixed(0);
  const what =
    format === 'stills'
      ? `${rendered.length} still(s)`
      : format === 'both'
      ? `${rendered.length} clip(s) + ${rendered.length} still(s)`
      : `${rendered.length} clip(s) + thumbnails`;
  console.log(`\nDone in ${elapsed}s — ${what} in ${path.relative(process.cwd(), outDir)}`);
};

main().catch((err) => {
  console.error('\nRender failed:', err.stack ?? err.message);
  process.exit(1);
});
