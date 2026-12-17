# Carousel Design Language

Every slide is a **composition**, not text on a background. Four layers, always in this order:

| Layer | Job |
|---|---|
| **Field** | Base plane. Flat color. Optional fine texture (dots / hairline grid / grain). Never a gradient by default. |
| **Blocks** | 1–3 opaque planes that carve the field into asymmetric regions. This is the color blocking. Blocks bleed off-canvas. |
| **Marks** | Geometric graphics from the archetype's motif vocabulary — ticks, arcs, brackets, dot matrices, rules, apertures. Drawn with divs/SVG, sized on the grid. |
| **Type** | Set on a fixed scale, aligned to a **block edge**, not to canvas center. |
| *Chrome* | Position ticks + role label. Identical treatment on all 14 roles — this is what makes them read as one post. |

## Signature: the Cut

Each slide has exactly one dominant edge — the boundary between its two largest regions. Two rules:

1. **Type keys off the Cut.** Headlines sit on it, hang from it, or straddle it. Never floated in the middle of dead space.
2. **Motion travels along the Cut.** Blocks wipe in along their own edge direction; type is revealed by masks sharing the Cut's axis. Nothing "fades up from nowhere."

Each archetype owns a Cut axis (vertical / horizontal / diagonal / arc / aperture) and a `cutRatio`, and `src/theme/layout.ts` turns that pair into real geometry for the five roles that appear in almost every carousel. The five axes collapse into four layout families — `edge-h`, `edge-v`, `angle`, `curve` — because four families designed well beats twenty-five designed badly.

**A `CUT = 9.6` literal inside a template is a bug.** That is how ten archetypes ended up rendering one composition in ten colourways. Geometry belongs in the resolver.

## Continuity: the stitch

The one device that crosses the seam between slides. Each adjacent pair shares a seam, and both sides draw a bar at the same height: the outgoing slide at its right edge, the incoming slide at its left. Swiping lines them up, so the mark continues across the gap instead of each slide starting over.

The height walks down the frame as the carousel progresses, so position encodes how far in the reader is. The bar is two-tone — part accent, part field ink — because a single accent bar disappears wherever the accent happens to sit on a low-contrast plane.

## Density

`full` is the default. `density: "statement"` strips a slide to one line: secondary copy is dropped, the plane retreats to a slab (or a circle sinks until only its crown shows), and the type ladder starts at 232px — the only place display type goes past 152.

Dropping the copy is not enough on its own. If the type box does not grow into the space, the fitter picks the same size it picked before and the slide is just emptier.

## Inversion

`invert` per slide swaps the field and block planes. Two things do not survive the swap and are handled rather than ignored:

- `quiet` was chosen to sit softly on the original field, so it is re-derived against the new one.
- the accent was chosen against the original field too. Any plane below 3:1 against the inverted field is given a drawn edge — the print answer, where a shape is defined by a line rather than by luminance.

## Grid

1080 × 1350, 12 columns × 16 rows. Unit = 90 × 84.375 px. Margin 72px (live area 936 × 1206).
Templates declare regions as grid spans. Asymmetry is structural: no template centers content on both axes except `Insight`, where the aperture is the point.

## Type scale (px @ 1080×1350)

| Token | Size | Use |
|---|---|---|
| `numeral` | 300 | hero stat — the biggest thing in the system |
| `d1` | 152 | Hook headline |
| `d2` | 120 | short display |
| `d3` | 96 | headline w/ body |
| `d4` | 76 | multi-line display |
| `d5` | 60 | compact display, card titles |
| `b1` | 40 | lead body |
| `b2` | 33 | body |
| `b3` | 27 | dense body, captions |
| `label` | 21 | uppercase, +0.14em tracking, role/eyebrow/chrome |

Body line-height 1.45, display 1.02–1.1 (tight — display type is a shape).

## Semantic palette

Themes never hand raw colors to templates. Each archetype exposes seven **roles**, and templates only ever ask for a role:

```
field / fieldInk      base plane + its text
block / blockInk      primary block + its text
accent / accentInk    the loud plane + its text
quiet                 muted marks, rules, secondary text on field
```

Contrast is therefore correct by construction, and the validation gate checks exactly the pairs that exist: `fieldInk:field`, `blockInk:block`, `accentInk:accent` ≥ 4.5:1, `quiet:field` ≥ 3:1.

## Archetypes

| # | Name | Archetype key | Palette intent | Type | Motif | Cut | Texture |
|---|---|---|---|---|---|---|---|
| 1 | **Instrument** | Tech/Data | deep ink, chalk block, signal orange | Archivo Black / IBM Plex Sans / IBM Plex Mono | measurement ticks, plotted axes, bracket corners, dot matrix | vertical, offset 1/3 | 4% dot grid |
| 2 | **Broadside** | Bold Editorial | ink on warm paper, oxblood + ochre | Abril Fatface / Lato | 12px rules, circular badge, drop-cap slab | horizontal, high | none |
| 3 | **Riso** | Playful/Bold | cobalt + coral on cream, multiply overlaps | Fredoka / Space Grotesk / Space Mono | overlapping circles & pills (blend multiply), halftone | diagonal 14° | 6% grain |
| 4 | **Terrace** | Warm Editorial/Lifestyle | olive, bone, apricot, rust | Cormorant Garamond / Lato | arcs, half-circle apertures, stacked semicircles | arc | none |
| 5 | **Blueprint** | Corporate/Authority | navy, cyan rule, white | Roboto Slab / Inter / IBM Plex Mono | hairline grid, dimension lines, registration marks | vertical rule columns | 8% hairline grid |
| 6 | **Aperture** | Soft Minimal | fog, graphite, lime tension accent | Syne / Inter | one large aperture, registration ticks | aperture edge | none |

Deliberately avoided: cream+serif+terracotta, near-black+acid-green, broadsheet hairlines-everywhere, and purple gradients. Blueprint uses hairlines but as technical drawing with color, not as a newspaper pastiche.

## Motion grammar (frames @ 30fps)

| Beat | Timing | Motion |
|---|---|---|
| Blocks wipe | `0 + 6i` → `+10` | translate along own edge, `-100% → 0`. Opaque, no fade — a wipe reads stronger. |
| Type rises | `10 + 4i` → `+12` | `y: 0.9em → 0`, opacity `0 → 1`, inside an `overflow:hidden` mask |
| Marks draw | `14 + 4i` → `+12` | scale on one axis, or stroke-dash draw |
| Numeral counts | `12` → `42` | ease-out, **unit suffix preserved** (`3x`, `50%`, `10K`) |
| Settle | by `duration − 18` | all motion complete; final ~0.6s is a still poster |
| Ambient | full duration | at most one shape, ≤3px sinusoidal drift over exactly one period, so the loop seam is invisible |

No flashing above 3Hz anywhere. Every template's last frame is screenshot-worthy on its own.

## Hard rules that came out of the audit

1. Fonts load via `@remotion/google-fonts` `loadFont()` at module scope; `fontFamily` gets a **family string only** — never `"700 Sora"`.
2. Copy is parsed for `**emphasis**` and rendered as accent-colored type. Raw asterisks on screen is a bug.
3. Count-up preserves non-numeric prefix/suffix.
4. Character-reveal animations must complete before the settle window, or the still frame shows truncated words.
5. Every text box declares a line budget and a font size that fits the region; the gate enforces word budgets that map to those boxes.
