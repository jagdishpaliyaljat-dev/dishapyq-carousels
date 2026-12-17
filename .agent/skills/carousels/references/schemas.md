# File shapes

Everything for a run lives in `runs/<runId>/`. Files 1–3 are written by hand (by you); 4–6 are generated.

```
carousels/<runId>/
  brief.json                 1. what was asked for
  storyplan.json             2. the arc and why
  slideplan.json             3. copy + theme  ← the gate's input
  slideplan.resolved.json    4. + durations   ← the renderer's input
  caption.txt                5. one caption for the post
  output/
    manifest.json            6. what to upload, in order
    …                        and the files, which depend on `format`:
```

| `format` | Files in `output/` |
|---|---|
| `video` *(default)* | `01.mp4 … NN.mp4` + `01_cover.jpg … NN_cover.jpg` |
| `stills` | `01.png … NN.png` — lossless, no video rendered |
| `both` | the MP4s and the PNGs |

Always read `manifest.uploadOrder` rather than globbing the directory: it lists
exactly the files to post, in order, whichever format was used.

## 1. `brief.json`

```json
{
  "topic": "The Forward Deployed Engineer",
  "goal": "Make senior product engineers want the role",
  "audience": "Product engineers and engineering leaders at B2B software companies",
  "tone": "technical, direct, evidence-led",
  "slideCount": 7,
  "cta": "Link in bio — field guide",
  "brandConstraints": "none"
}
```

## 2. `storyplan.json`

```json
{
  "arcName": "Hook–Problem–Insight–Proof–Voice–Anatomy–CTA",
  "why": "The claim is counter-intuitive to leaders, so the arc leads with the cost of the status quo before the mechanism.",
  "beats": [
    { "beat": "Hook", "role": "hook", "job": "Name the counter-intuitive move" },
    { "beat": "Problem", "role": "context", "job": "Show what relayed requirements cost" }
  ]
}
```

`beat` is a short label that appears as the slide's chrome caption, so keep it one or two words.

## 3. `slideplan.json` — the gate's input

```json
{
  "runId": "fde",
  "arcName": "Hook–Problem–Insight–Proof–Voice–Anatomy–CTA",
  "format": "video",
  "theme": {
    "name": "Instrument — field instrumentation",
    "archetype": "instrument",
    "motion": { "personality": "snappy", "tempo": 1.05 },
    "paletteOverrides": {},
    "fonts": { "display": "Archivo Black" },
    "brand": { "accent": "#FF5A1F", "wordmark": "Northwind" },
    "direction": "ltr"
  },
  "slides": [
    {
      "index": 1,
      "beat": "Hook",
      "role": "hook",
      "copy": "Move your best engineer off the roadmap",
      "tempoScale": 1.15,
      "props": {
        "eyebrow": "Field note 01",
        "headline": "Move your best engineer **off** the roadmap",
        "kicker": "Then put them where the work actually happens."
      }
    },
    {
      "index": 3,
      "beat": "Insight",
      "role": "insight",
      "copy": "Proximity beats process",
      "invert": true,
      "density": "statement",
      "tempoScale": 0.88,
      "props": { "headline": "Proximity beats **process**" }
    }
  ]
}
```

### top level

| field | notes |
|---|---|
| `runId` | must match the directory name |
| `arcName` | free text; record which arc, and say so if you overruled an ordering rule |
| `format` | `video` (default) \| `stills` \| `both`. Recorded here rather than passed as a flag, so a run reproduces from its files |

### theme

| field | notes |
|---|---|
| `name` | free text, appears in the manifest |
| `archetype` | one of ten — see `theme-generation.md` |
| `motion.personality` | `snappy` \| `measured` \| `precise` \| `gentle` |
| `motion.tempo` | 0.8–1.3, scales every stagger |
| `paletteOverrides` | partial `Palette`, re-checked for contrast |
| `fonts` | `{ display?, body?, utility? }`, registry keys only |
| `brand` | `{ accent?, wordmark? }` — do not supply an accent ink, it is derived |
| `direction` | `ltr` (default) or `rtl`; `rtl` mirrors the grid |

### slide

| field | notes |
|---|---|
| `index` | 1-based, must match position |
| `beat` | chrome caption, 1–2 words |
| `role` | one of the fourteen in `references/templates.md` |
| `copy` | plain-text spine of the slide; the fallback if a template's prop is missing, and what a reader would say the slide says |
| `props` | per-role structured content — the required keys are listed per role |
| `invert` | flip this slide to the palette's negative. 1–2 per post, never adjacent |
| `density` | `full` (default) or `statement`. `statement` only on `hook`, `insight`, `quote`, `cta` |
| `tempoScale` | 0.8–1.25, multiplies the run tempo for this slide only |

`**emphasis**` is supported in any display or body string. One phrase per slide.

`hook` and `spotlight` also accept `props.image`:

```json
"image": { "src": "photos/floor.jpg", "focus": "center", "tone": "accent" }
```

`src` is a path inside the engine's `public/` directory, or an `https:`/`data:` URL. The image is duotoned into the palette and placed as a plane, not as a background — and no copy is ever set on top of it. The gate checks the file exists before you spend a render on it.

Do not write `durationInFrames`, `prevRole` or `nextRole` — the gate computes them.

## 4. `slideplan.resolved.json` — generated

The plan plus, per slide, `wordCount`, `durationSeconds`, `durationInFrames`, and a top-level `validation` block:

```json
"validation": {
  "validatedAt": "2026-07-30T…",
  "totalDurationFrames": 1227,
  "totalDurationSeconds": 40.9,
  "warnings": [],
  "checks": {
    "rolesKnown": true,
    "requiredPropsPresent": true,
    "contrastAA": true,
    "durationsSettle": true,
    "slideCountInRange": true,
    "bookends": true
  }
}
```

Those flags are written only on a pass, so their presence means the checks ran — not that someone asserted them.

## 5. `caption.txt`

Plain text. One caption for the whole post, a blank line, then the hashtag block. Instagram carousels have a single caption; per-slide captions do not exist.

## 6. `output/manifest.json` — generated

```json
{
  "runId": "fde",
  "renderedAt": "2026-07-30T…",
  "theme": { "name": "Instrument — field instrumentation", "archetype": "instrument" },
  "resolution": { "width": 1080, "height": 1350, "fps": 30 },
  "audio": "none — silent by design; motion carries the pacing",
  "uploadOrder": ["01.mp4", "02.mp4", "…"],
  "totalDurationSeconds": 40.9,
  "slides": [
    {
      "index": 1,
      "role": "hook",
      "beat": "Hook",
      "file": "01.mp4",
      "cover": "01_cover.jpg",
      "durationInFrames": 150,
      "durationSeconds": 5,
      "bytes": 275000,
      "wordCount": 18
    }
  ]
}
```

`uploadOrder` is the order to add the files in the Instagram composer. Re-rendering one slide merges into the existing manifest rather than replacing it.
