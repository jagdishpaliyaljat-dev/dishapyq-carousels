#!/usr/bin/env node
/**
 * Build the example gallery page.
 *
 *   node scripts/gallery.mjs [--runs-dir ../examples] [--out ../gallery.html]
 *
 * Reads each run's slideplan.resolved.json and output/manifest.json, plus the
 * archetype palettes, and writes a single self-contained HTML file that plays the
 * rendered clips. Generated rather than hand-written so it cannot drift from what
 * was actually rendered.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(__dirname, '..');
const repoRoot = path.join(appRoot, '..', '..', '..');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};

const runsDir = path.resolve(arg('runs-dir', path.join(repoRoot, 'examples')));
const outPath = path.resolve(arg('out', path.join(repoRoot, 'gallery.html')));

/* ── archetype metadata, read from source ────────────────────────────── */

const archSrc = fs.readFileSync(path.join(appRoot, 'src/theme/archetypes.ts'), 'utf8');
const typesSrc = fs.readFileSync(path.join(appRoot, 'src/types.ts'), 'utf8');
const keys = [
  ...(/ARCHETYPE_KEYS\s*=\s*\[([\s\S]*?)\]/.exec(typesSrc)?.[1] ?? '').matchAll(/'([^']+)'/g),
].map((m) => m[1]);

const archetypes = {};
for (const key of keys) {
  const start = archSrc.indexOf(`key: '${key}'`);
  const slice = archSrc.slice(start, archSrc.indexOf('\n  },', start));
  const grab = (f) => new RegExp(`${f}:\\s*'([^']+)'`).exec(slice)?.[1] ?? null;
  archetypes[key] = {
    name: grab('name'),
    tone: [...(/tone:\s*\[([^\]]*)\]/.exec(slice)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]),
    palette: Object.fromEntries(
      ['field', 'fieldInk', 'block', 'blockInk', 'accent', 'accentInk', 'quiet'].map((r) => [r, grab(r)])
    ),
    fonts: [...slice.matchAll(/family:\s*'([^']+)'/g)].map((m) => m[1]),
    motif: grab('motif'),
    cut: grab('cut'),
  };
}

/* ── collect runs ────────────────────────────────────────────────────── */

const runs = fs
  .readdirSync(runsDir)
  .filter((d) => fs.existsSync(path.join(runsDir, d, 'output', 'manifest.json')))
  .sort()
  .map((id) => {
    const dir = path.join(runsDir, id);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'output', 'manifest.json'), 'utf8'));
    const brief = fs.existsSync(path.join(dir, 'brief.json'))
      ? JSON.parse(fs.readFileSync(path.join(dir, 'brief.json'), 'utf8'))
      : {};
    const plan = JSON.parse(fs.readFileSync(path.join(dir, 'slideplan.resolved.json'), 'utf8'));
    const captionPath = path.join(dir, 'caption.txt');
    const caption = fs.existsSync(captionPath) ? fs.readFileSync(captionPath, 'utf8').trim() : '';
    return { id, manifest, brief, plan, caption, rel: path.relative(path.dirname(outPath), dir) };
  });

if (!runs.length) {
  console.error(`No rendered runs found in ${runsDir}`);
  process.exit(1);
}

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const roles = [...new Set(runs.flatMap((r) => r.plan.slides.map((s) => s.role)))];
const allRoles = [
  ...(/TEMPLATE_ROLES\s*=\s*\[([\s\S]*?)\]/.exec(typesSrc)?.[1] ?? '').matchAll(/'([^']+)'/g),
].map((m) => m[1]);

/* ── page ────────────────────────────────────────────────────────────── */

const swatches = (p) =>
  ['field', 'block', 'accent', 'quiet']
    .map((role) => `<i style="background:${p[role]}" title="${role} ${p[role]}"></i>`)
    .join('');

const card = (run) => {
  const a = archetypes[run.plan.theme.archetype] ?? { palette: {}, fonts: [] };
  const bySlide = new Map(run.plan.slides.map((s) => [s.index, s]));
  const isStatic = (run.manifest.format ?? 'video') === 'stills';
  const slides = run.manifest.slides
    .map((s) => {
      // the per-slide levers, surfaced so the page shows WHY two slides in the
      // same run look different rather than leaving it to be guessed
      const p = bySlide.get(s.index) ?? {};
      const tags = [
        p.invert ? '<i class="tag inv">invert</i>' : '',
        p.density === 'statement' ? '<i class="tag stm">statement</i>' : '',
        p.tempoScale && p.tempoScale !== 1 ? `<i class="tag spd">${p.tempoScale}\u00d7</i>` : '',
      ].join('');
      // a stills run has no clip to play, so show the image itself
      const media = isStatic
        ? `<img src="${esc(run.rel)}/output/${esc(s.cover)}" alt="Slide ${s.index}: ${esc(s.role)}" loading="lazy">`
        : `<video
            preload="none"
            muted loop playsinline
            poster="${esc(run.rel)}/output/${esc(s.cover)}"
            data-src="${esc(run.rel)}/output/${esc(s.file)}"></video>`;
      const meta = isStatic ? 'still' : `${s.durationSeconds}s`;
      return `
        <figure class="slide">
          ${media}
          <figcaption><b>${String(s.index).padStart(2, '0')}</b> ${esc(s.role)} \u00b7 ${meta}${tags}</figcaption>
        </figure>`;
    })
    .join('');

  return `
    <section class="run" id="${esc(run.id)}">
      <header>
        <div class="meta">
          <h2>${esc(run.brief.topic ?? run.id)}</h2>
          <p class="goal">${esc(run.brief.goal ?? '')}</p>
          <dl>
            <div><dt>Theme</dt><dd>${esc(a.name)} <span class="sw">${swatches(a.palette)}</span></dd></div>
            <div><dt>Type</dt><dd>${a.fonts.map(esc).join(' · ')}</dd></div>
            <div><dt>Motif / cut</dt><dd>${esc(a.motif)} · ${esc(a.cut)}</dd></div>
            <div><dt>Arc</dt><dd>${esc(run.plan.arcName)}</dd></div>
            <div><dt>${isStatic ? 'Output' : 'Runtime'}</dt><dd>${
              isStatic
                ? `${run.manifest.slides.length} still images`
                : `${run.manifest.totalDurationSeconds}s over ${run.manifest.slides.length} clips`
            }</dd></div>
            <div><dt>Audience</dt><dd>${esc(run.brief.audience ?? '')}</dd></div>
          </dl>
        </div>
      </header>
      <div class="strip">${slides}</div>
      ${
        run.caption
          ? `<details class="caption"><summary>Caption for the post</summary><pre>${esc(run.caption)}</pre></details>`
          : ''
      }
    </section>`;
};

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Carousel generator — example gallery</title>
<style>
  :root {
    /* Page chrome is deliberately neutral: ten carousel palettes are already
       fighting for attention, so the frame around them stays greyscale. */
    --bg: #f6f5f2;
    --panel: #ffffff;
    --line: #e3e1db;
    --ink: #16171a;
    --dim: #6c7076;
    --rule: #cfccc4;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font: 15px/1.55 ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--ink); text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .wrap { max-width: 1560px; margin: 0 auto; padding: 0 28px 96px; }

  .masthead { padding: 72px 0 40px; border-bottom: 1px solid var(--line); }
  .masthead h1 { margin: 0 0 12px; font-size: clamp(30px, 4.4vw, 52px); letter-spacing: -0.02em; line-height: 1.05; }
  .masthead p { margin: 0 0 26px; max-width: 66ch; color: var(--dim); font-size: 17px; }
  .counts { display: flex; flex-wrap: wrap; gap: 10px 32px; padding: 0; margin: 0 0 22px; list-style: none; }
  .counts b { display: block; font-size: 26px; letter-spacing: -0.01em; }
  .counts span { color: var(--dim); font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; }
  .rolelist { display: flex; flex-wrap: wrap; gap: 6px; }
  .rolelist code {
    font-size: 12px; padding: 3px 8px; border: 1px solid var(--line);
    border-radius: 999px; color: var(--dim); font-family: ui-monospace, SFMono-Regular, monospace;
  }
  .rolelist code.used { color: var(--ink); border-color: var(--rule); background: var(--panel); }

  .note {
    margin: 28px 0 0; padding: 14px 16px; border-left: 3px solid var(--ink);
    background: var(--panel); color: var(--dim); font-size: 13.5px; max-width: 78ch;
  }
  .note strong { color: var(--ink); }

  .run { padding: 56px 0; border-bottom: 1px solid var(--line); }
  .run header { display: flex; gap: 32px; align-items: flex-start; margin-bottom: 22px; }
  .meta { flex: 1 1 auto; min-width: 0; }
  .run h2 { margin: 0 0 6px; font-size: clamp(21px, 2.4vw, 30px); letter-spacing: -0.015em; }
  .goal { margin: 0 0 18px; color: var(--dim); max-width: 62ch; }
  dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px 26px; margin: 0; }
  dt { color: var(--dim); font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 3px; }
  dd { margin: 0; font-size: 14px; }
  .sw { display: inline-flex; gap: 3px; vertical-align: -2px; margin-left: 6px; }
  .sw i { width: 13px; height: 13px; border-radius: 2px; display: block; outline: 1px solid rgba(0,0,0,.16); }

  /* A carousel is a horizontal sequence, so the strip scrolls rather than
     wrapping — but the eight-slide runs have to be visible without scrolling on
     a normal screen, so the slides shrink instead. */
  .strip {
    display: flex; gap: 14px; overflow-x: auto; padding-bottom: 14px;
    scroll-snap-type: x mandatory; scrollbar-width: thin;
  }
  .strip::-webkit-scrollbar { height: 8px; }
  .strip::-webkit-scrollbar-thumb { background: var(--rule); border-radius: 4px; }
  .slide { margin: 0; flex: 1 1 0; min-width: 132px; max-width: 236px; scroll-snap-align: start; }
  .slide video, .slide img {
    display: block; width: 100%; aspect-ratio: 4 / 5; height: auto; background: var(--panel);
    border: 1px solid var(--line); border-radius: 3px; cursor: pointer;
    box-shadow: 0 1px 2px rgba(0,0,0,.05), 0 10px 26px rgba(0,0,0,.04);
  }
  .slide figcaption {
    margin-top: 8px; color: var(--dim); font-size: 11.5px;
    font-family: ui-monospace, SFMono-Regular, monospace; letter-spacing: 0.02em;
  }
  .slide figcaption b { color: var(--ink); }
  .tag {
    display: inline-block; margin-left: 6px; padding: 1px 5px; border-radius: 2px;
    font-style: normal; font-size: 10px; letter-spacing: .04em; text-transform: uppercase;
    border: 1px solid var(--line); color: var(--dim);
  }
  .tag.inv { border-color: #b9b4a8; color: #4a4a46; background: #eceae3; }
  .tag.stm { border-color: #b6c3ce; color: #3d5568; background: #e8eef4; }
  .tag.spd { border-color: #cbbfae; color: #6a5333; background: #f3ece1; }
  .caption { margin-top: 18px; border-top: 1px solid var(--line); padding-top: 12px; }
  .caption summary {
    cursor: pointer; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--dim);
  }
  .caption pre {
    margin: 12px 0 0; white-space: pre-wrap; font: 14px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--ink); max-width: 76ch;
  }

  footer { padding: 48px 0 0; color: var(--dim); font-size: 13px; max-width: 70ch; }

  @media (max-width: 720px) {
    .wrap { padding: 0 16px 64px; }
    .slide, .slide video { width: 220px; }
    .slide video { height: 275px; }
  }
</style>
</head>
<body>
<div class="wrap">

  <div class="masthead">
    <h1>Instagram carousels, generated as animated slides</h1>
    <p>Every clip below was produced by the same pipeline: a brief becomes a story arc, the arc becomes
    typed slides, a validation gate refuses anything unreadable, and the renderer emits one silent
    1080×1350 video per slide. Nothing here is hand-composed in a design tool.</p>
    <ul class="counts">
      <li><b>${runs.length}</b><span>topics</span></li>
      <li><b>${new Set(runs.map((r) => r.plan.theme.archetype)).size}</b><span>themes</span></li>
      <li><b>${roles.length}/${allRoles.length}</b><span>template roles shown</span></li>
      <li><b>${runs.reduce((a, r) => a + r.manifest.slides.length, 0)}</b><span>clips</span></li>
      <li><b>${Math.round(runs.reduce((a, r) => a + r.manifest.totalDurationSeconds, 0))}s</b><span>total runtime</span></li>
    </ul>
    <div class="rolelist">
      ${allRoles.map((r) => `<code class="${roles.includes(r) ? 'used' : ''}">${esc(r)}</code>`).join('')}
    </div>
    <p class="note"><strong>These examples are fictional.</strong> Topics, quotes, names and figures were
    invented to exercise the templates. Do not reuse the numbers or attributions as real claims.
    Clips play on scroll; click any slide to pause it.</p>
  </div>

  ${runs.map(card).join('\n')}

  <footer>
    <p>Generated by <code>scripts/gallery.mjs</code> from each run's <code>manifest.json</code>.
    Rendered at 1080×1350, 30fps, h264, silent by design — motion carries the pacing that music
    normally would, because Instagram carousels cannot take an audio track through the API.</p>
  </footer>
</div>

<script>
  // Load and play only what is on screen: 60 clips at once would stall the page.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        if (!v.dataset.paused) v.play().catch(() => {});
      } else {
        v.pause();
      }
    }
  }, { rootMargin: '120px', threshold: 0.25 });

  document.querySelectorAll('video').forEach((v) => {
    io.observe(v);
    v.addEventListener('click', () => {
      if (v.paused) { v.dataset.paused = ''; delete v.dataset.paused; v.play().catch(() => {}); }
      else { v.pause(); v.dataset.paused = '1'; }
    });
  });
</script>
</body>
</html>
`;

fs.writeFileSync(outPath, html);
console.log(
  `Wrote ${path.relative(process.cwd(), outPath)} — ${runs.length} runs, ${runs.reduce(
    (a, r) => a + r.manifest.slides.length,
    0
  )} clips`
);
