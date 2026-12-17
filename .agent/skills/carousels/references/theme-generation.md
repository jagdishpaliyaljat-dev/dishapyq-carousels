# Choosing a theme

One theme per carousel — that coherence is what makes seven separate videos read as one post. Pick an **archetype**; do not author colours.

An archetype supplies the semantic palette, the type trio, the shape-motif vocabulary, the Cut axis and the texture. All ten are contrast-verified by `npm test`.

Not sure which? Rank them against the brief:

```bash
node scripts/suggest-theme.mjs --run <runId>
node scripts/suggest-theme.mjs --text "sourdough starter, warm patient craft"
```

It scores each archetype's own tone words against the brief and prints the top three with the words that earned them. It prints a ranking; it never applies one.

## The ten

| key | reads as | palette intent | type | motif |
|---|---|---|---|---|
| `instrument` | technical, precise, measured | deep ink field, chalk planes, signal orange | Archivo Black / IBM Plex Sans / IBM Plex Mono | measurement ticks, dot matrices, brackets |
| `broadside` | opinionated, editorial, cultural | ink on warm paper, oxblood planes, ochre | Abril Fatface / Lato | heavy rules, circular seal |
| `riso` | playful, communal, irreverent | cobalt and coral on cream, multiply overlaps | Fredoka / Space Grotesk / Space Mono | overlapping discs, halftone |
| `terrace` | warm, human, crafted | olive and bone, apricot, rust | Cormorant Garamond / Lato | arcs, half-circle apertures |
| `blueprint` | corporate, systematic, authoritative | navy field, white planes, cyan rules | Roboto Slab / Inter / IBM Plex Mono | hairline grid, dimension lines, registration marks |
| `aperture` | minimal, calm, premium | fog and graphite, lime tension accent | Syne / Inter | one large aperture, registration ticks |
| `clinic` | evidence-led, careful, clinical | pale teal field, deep teal planes, amber | Newsreader / Public Sans | wave rules |
| `track` | physical, competitive, loud | brick field, chalk planes, start-line yellow | Anton / Chivo | lane markings |
| `atlas` | journalistic, civic, analytical | paper field, forest planes, signal orange | Familjen Grotesk / Public Sans / IBM Plex Mono | wave rules on a grid |
| `gallery` | curatorial, formal, literary | near-black field, bone planes, old gold | Instrument Serif / Inter | concentric frames |

Match the archetype to the **audience's** world, not to your own taste. Developer tooling is `instrument` or `blueprint`; a wellness brand is `terrace`; a student community is `riso`; a design studio is `aperture`; a manifesto is `broadside`.

## The Cut decides the composition

Each archetype declares a `cut` axis and a `cutRatio`, and those are what make two archetypes produce genuinely different slides rather than the same slide in different colours. The five axes collapse into four layout families:

| `cut` | family | what a hook looks like |
|---|---|---|
| `horizontal` | edge-h | plane owns the bottom band; headline hangs off the cut |
| `vertical` | edge-v | full-height spine down one side, eyebrow running up it |
| `diagonal` | angle | raked plane; the rake is the only edge, so no drawn rule |
| `arc` | curve | dome rising from the bottom, type centred above it |
| `aperture` | curve | circle that irises open |

`cutRatio` (0–1) is how much of the canvas the dominant plane takes along that axis, so `instrument` at 0.62 and `blueprint` at 0.58 land in different places inside the same family.

The five roles that appear in almost every carousel — `hook`, `context`, `insight`, `stat`, `cta` — all resolve their geometry from the Cut. The `stat` gauge follows it too: a horizontal bar under a bottom band, a standing column beside a side plane, a ring inside a curved cut.

You do not set this per slide. It comes from the archetype, which is the point: one choice, ten consistent compositions.

## Motion

```json
"motion": { "personality": "snappy", "tempo": 1.05 }
```

- `personality` — `snappy` (overshoot-free but quick), `measured`, `precise`, `gentle`. Match the archetype's character: `instrument`/`riso` snappy, `blueprint` precise, `terrace`/`aperture` gentle, `broadside` measured.
- `tempo` — 0.8–1.3. Scales every stagger. Above 1 is faster. Leave at 1 unless you have a reason.

## Brand colours

```json
"paletteOverrides": { "accent": "#ff4d00", "accentInk": "#1a0d00" }
```

Override the **role**, not the hex you like the look of. The roles are:

| role | what it is |
|---|---|
| `field` | the base plane |
| `fieldInk` | text on the field |
| `block` | the primary carving plane |
| `blockInk` | text on the block |
| `accent` | the loud plane |
| `accentInk` | text on the accent |
| `quiet` | muted marks, rules, secondary text on the field |

Override an ink whenever you override its plane. The gate re-checks `fieldInk:field`, `blockInk:block` and `accentInk:accent` at 4.5:1, plus `quiet:field` and `block:field` at 3:1, and refuses the plan if a brand colour breaks readability. That failure is the system working; pick a darker or lighter variant of the brand colour rather than removing the check.

## Inversion

```json
"invert": true
```

Swaps the field and block planes, so the slide reads as its own negative. Set it **per slide**, not on the theme:

```json
{ "role": "insight", "invert": true, "props": { ... } }
```

At most one or two per post and never on adjacent slides — the gate warns on both, and warns again if a carousel of six or more has no tonal break at all.

`quiet` is re-derived on an inverted slide, because a muted grey chosen for a light field disappears on a dark one. Any plane that falls below 3:1 against the inverted field is drawn with an edge instead of relying on luminance, so the composition survives the swap; the gate tells you when that has happened so it is a known trade rather than a surprise.

## Brand kit

What a real user arrives with: one colour, a name, and sometimes a typeface.

```json
"brand": { "accent": "#2F6F4E", "wordmark": "Northwind" },
"fonts": { "display": "Familjen Grotesk", "body": "Public Sans" }
```

- `brand.accent` replaces the archetype accent. **Do not supply its ink** — it is derived from the palette's own inks, falling back to near-black or near-white only if none clears 4.5:1.
- `brand.wordmark` is set small in the chrome on every slide, before the beat label. Keep it under 18 characters; the gate warns past that.
- `fonts.*` are registry keys, not arbitrary families. Substitution keeps the archetype's weights — the archetype chose 800 for a reason.

## Writing systems

The registry ships eleven non-latin faces (Devanagari, Arabic, Hebrew, Thai, Japanese, Simplified Chinese, Korean, plus Cyrillic/Greek via Noto). They load on demand rather than at module scope, because a CJK weight is several megabytes and every latin render would otherwise pay for it.

```json
"fonts": { "display": "Cairo", "body": "IBM Plex Sans Arabic", "utility": "IBM Plex Sans Arabic" },
"direction": "rtl"
```

`direction: "rtl"` mirrors the grid: every plane, type block and mark flips, because all of them are placed through one primitive. Type alignment follows the writing direction, and edge margins are logical rather than physical.

**Known limit:** marks still draw left-to-right — a rule that grows from the left in LTR also grows from the left in RTL. It reads as a stylistic choice rather than a bug, but it is not mirrored.
