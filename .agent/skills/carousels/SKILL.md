---
name: carousels
description: Turn a topic or piece of content into an Instagram carousel — either animated vertical videos (1080×1350, silent kinetic typography) or static image slides, whichever the user asks for. One designed composition per slide, with a single coherent visual identity across the post. Use when the user wants Instagram/social carousels, static or animated slide posts, carousel images, or kinetic-typography social video.
---

# Instagram Video-Carousel Generator

Produces a swipeable carousel as **N short silent videos**, one per slide — or as **static images**, if that is what the user wants. Motion is the default because the API cannot attach native audio to a carousel, and static cards feel flat without it. It is a default, not a rule.

Each slide is a **composition**: colour planes carving the frame, geometric marks from the theme's motif vocabulary, and type aligned to a plane edge. Not text centred on a background. Read `design-system/DESIGN-LANGUAGE.md` (in this skill's directory) before changing any template.

## Invocation

`/carousels <topic>` or plain English. If the argument **starts with a format word**, that word is the format and the rest is the topic — it has already been answered, so do not ask again:

| Leading word | `format` |
|---|---|
| `image` · `images` · `still` · `stills` · `static` | `stills` |
| `video` · `clip` · `clips` · `animated` | `video` |
| `both` | `both` |

```
/carousels image the three rules of a good design brief
/carousels video why code review latency compounds
/carousels why code review latency compounds     ← format not given, so ask
```

## Running the tools

Every command goes through one wrapper at `bin/carousels` **inside this skill's directory**. Use its absolute path — the skill is usually installed outside the user's project:

```bash
CAROUSELS="<this skill's directory>/bin/carousels"
```

It writes all output into `./carousels/<runId>/` relative to the directory the user is working in, so nothing lands in the plugin cache.

## Pipeline

### 1. Setup (first run on a machine)

```bash
"$CAROUSELS" setup     # installs Remotion + a headless Chromium. Minutes, once.
"$CAROUSELS" test      # self-test: contrast, role coverage, gate behaviour
```

If `setup` has not been run, every other command says so and stops. Tell the user plainly that this is a one-time download of a few hundred megabytes before starting it. A plugin update replaces the install directory, so it runs again after upgrades.

### 2. Take the brief → `carousels/<runId>/brief.json`

Ask only for what you cannot infer: topic/content, goal, audience, tone, slide count (6–8 default, 4–10 allowed), what the CTA should ask for, any brand colours or a wordmark. Pick `runId` as a short slug.

**Ask about output format** unless the invocation already settled it (see above), or the request says so in passing ("make me a video carousel", "I need PNGs for Buffer"):

> Video or static images? Video is the default — the Instagram API cannot attach music to a carousel, so motion is what replaces it. Static is right if you are scheduling through a tool that rejects video, or you need PNGs.

Record the answer as `format` at the top level of `slideplan.json`:

| `format` | Output | Cost |
|---|---|---|
| `video` *(default)* | one MP4 per slide + a JPEG thumbnail | ~25s for six slides |
| `stills` | one lossless PNG per slide, no video rendered | ~4s for six slides |
| `both` | MP4s and PNGs from the same plan | as video |

Nothing else in the pipeline changes. The same plan, the same compositions, the same gate — `stills` exports the frame each animation settles into, which is a composed poster because every clip is required to settle before it ends. Do not describe the static version as reduced.

### 3. Choose the arc → `carousels/<runId>/storyplan.json`

From `references/story-arcs.md`. Record *why* that arc suits this content. Slide 1 is always `hook`, the last is always `cta` — the gate enforces it.

`context` on slide 2 is the natural choice and therefore the rut. Check the cold-open arcs before defaulting to it.

### 4. Write the copy and pick templates → `carousels/<runId>/slideplan.json`

One beat → one slide → one role. Roles, their props and their word budgets are in `references/templates.md`; the file shape is in `references/schemas.md`.

Copy is design material — `references/writing.md` has the hook patterns and the rules that keep it from reading as generated. Use `**emphasis**` for one phrase per slide; the templates render it and raw asterisks never reach the screen.

### 5. Choose the theme (part of `slideplan.json`)

Pick one of the ten archetypes in `references/theme-generation.md` by tone, or rank them:

```bash
"$CAROUSELS" suggest --run <runId>
```

The archetype supplies palette, typefaces, motif and **Cut axis** — the Cut is what makes a hook in `terrace` a genuinely different composition from a hook in `instrument`, so do not invent colours or layouts. Brand colours go in `brand` / `paletteOverrides`; the gate re-checks contrast after merging them.

### 6. Give the set a shape

A carousel where every slide is equally dense, equally paced and on the same field reads as a stack of cards. Before the gate, add:

- `invert: true` on **one or two** slides (never adjacent) — that slide renders as the palette's negative.
- `density: "statement"` on **one** slide, usually the hook or the insight — strips it to a single line at poster scale.
- `tempoScale` where the pacing should change: the hook snaps at 1.1–1.2, the insight dwells at 0.85–0.9.

The gate warns if a set of six or more uses none of these.

### 7. Gate

```bash
"$CAROUSELS" check <runId>            # warnings are advisory
"$CAROUSELS" check <runId> --strict   # warnings block
```

Hard-fails on unknown roles, missing required props, non-hex or unreadable palettes, fonts outside the registry, missing image files, bad slide count or bookends, copy far past budget, and clips too short to settle. Warns on the story-arc ordering rules and on a set with no tonal break — read them and usually act on them. Writes `slideplan.resolved.json` with per-slide `durationInFrames`.

### 8. Render

```bash
"$CAROUSELS" render <runId>              # all slides, in the plan's format
"$CAROUSELS" render <runId> --slide 3    # just one, after an edit
"$CAROUSELS" render <runId> --format stills   # override the plan for one run
```

Writes `output/` and `output/manifest.json`. `manifest.uploadOrder` always lists the files to post, in order, whichever format was chosen — use it rather than globbing the directory.

### 9. Look at the output before handing it over

Non-negotiable. Build a contact sheet and actually look at it:

```bash
cd carousels/<runId>/output
# video runs
ffmpeg -pattern_type glob -i "*_cover.jpg" \
  -filter_complex "scale=330:412,tile=4x2:padding=10" -frames:v 1 /tmp/sheet.png
# stills runs
ffmpeg -pattern_type glob -i "[0-9][0-9].png" \
  -filter_complex "scale=330:412,tile=4x2:padding=10" -frames:v 1 /tmp/sheet.png
```

Check: nothing clipped, hierarchy reads at thumbnail size, each slide differs from its neighbours, one identity across the set. On a video run, also pull frames from one clip at a few timestamps and confirm it animates and then holds still.

### 10. Caption → `carousels/<runId>/caption.txt`

One caption for the whole post (Instagram carousels have one), then a hashtag block. Structure is in `references/writing.md`.

### 11. Hand over

List the files, give the upload order from `manifest.uploadOrder`, and say plainly that publishing is not automated — these are files to upload. On a `stills` run, do not offer the video as an upsell; they chose.

## Editing a single slide

Edit that slide in `slideplan.json` → re-run `check` → `render <runId> --slide N`. The manifest merges, so other slides are untouched.

## Design review without rendering video

```bash
"$CAROUSELS" preview                       # 14 role stills, one archetype
"$CAROUSELS" preview --matrix              # every role × every archetype
"$CAROUSELS" preview --role stat --archetype riso
"$CAROUSELS" preview --matrix --invert     # the negative of every slide
"$CAROUSELS" preview --matrix --statement  # the stripped-back density
```

This is the fast loop for judging composition.

## Rules that came from real failures

1. **Fonts only via `engine/src/theme/fontRegistry.ts`.** `fontFamily` takes a family name, never a `"700 Sora"` shorthand — that silently falls back to Times, and every frame renders in the wrong typeface.
2. **Type size is computed, never hardcoded.** `fitText` measures the real font in the render browser and picks the largest size that fits. If a headline looks small, its box is too small — change the layout, not the number.
3. **Colour comes from semantic roles** (`field`/`block`/`accent` plus their inks), never raw hex in a template. For accent used as *type*, call `accentText()`; for `**emphasis**`, the tint is re-checked against the current field because an inverted slide has a different one underneath.
4. **Layout comes from the Cut, never from a literal.** A `CUT = 9.6` in a template is how ten archetypes ended up producing one composition. Geometry lives in `engine/src/theme/layout.ts`.
5. **Every clip settles** at least 0.6s before it ends, so the final frame is a still poster and the autoplay loop seam is invisible. The one post-settle gesture (`afterBeat`) finishes inside that guarantee.
6. **The gate reads its lists from source.** Add a role to `TEMPLATE_ROLES` and the gate demands a contract for it; add a font and it becomes legal automatically. There is no second list to keep in sync.

## Out of scope

Auto-publishing to Instagram, audio/voiceover, fonts outside the registry, and photography beyond the duotoned image plane on `hook` and `spotlight`.
