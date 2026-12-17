# Template roles

Fourteen roles. Each is a distinct composition with its own Cut, not a variant of a shared card. Pick by the job the slide does, not by how the copy happens to be shaped.

`role` values are exactly as written here — the gate reads them from `src/types.ts`.

Word budgets count **every word that reaches the screen**, eyebrows and kickers included. Past the budget the slide still fits (type scales down automatically) but the composition loosens — that is a warning, not an error. Far past it is an error: split the slide.

Durations are computed by the gate from the word count, floored at the base and capped at base + 1.6s.

## What the Cut changes

Five roles — `hook`, `context`, `insight`, `stat`, `cta` — resolve their geometry from the archetype's `cut` axis rather than from a literal in the template. The description below each of those is the **horizontal-cut** reading; a vertical cut gives the same role a full-height side plane, a diagonal cut a raked one, and arc/aperture a dome or a circle. See `theme-generation.md`.

The other nine roles have compositions that are already load-bearing (a measured bar, a numbered legend, a split screen) and keep their layout across archetypes.

## Per-slide modifiers

| field | applies to | effect |
|---|---|---|
| `invert` | any role | that slide renders on the palette's negative |
| `density: "statement"` | `hook`, `insight`, `quote`, `cta` | secondary copy is dropped, the plane retreats, the type goes up to 232px. Budget drops to 14 words |
| `tempoScale` | any role | 0.8–1.25 on top of the run tempo |
| `props.image` | `hook`, `spotlight` | a duotoned photograph takes the plane. Copy never sits on it |

---

## hook — slide 1, always

Oversized headline over an accent plane that owns the bottom third and bleeds off three edges.

| | |
|---|---|
| props | `headline` (required), `kicker`, `eyebrow` |
| words | 3–20 |
| base | 3.4s |

The whole post is judged on this frame. One claim, no preamble. `kicker` sits on the accent plane and is the only place a second sentence belongs.

## context — the situation, the problem, the stakes

L-shaped cut: headline across the top of the open field, paragraph inside a block plane that bleeds off the bottom-right, accent rule in the left gutter.

| | |
|---|---|
| props | `headline` (required), `body` (required), `eyebrow` |
| words | 18–46 |
| base | 4.6s |

The only role with room for a real paragraph. Body up to ~7 lines.

## insight — the one-line mechanism

The one deliberately centred composition, earned by layering: an accent plane offset behind a block card.

| | |
|---|---|
| props | `headline` (required), `note`, `eyebrow` |
| words | 4–22 |
| base | 4.0s |

Use for the sentence you want screenshotted. `note` is the supporting clause underneath.

## listicle-item — one numbered item, one slide

The index numeral is the composition: 340px, bleeding off the left edge, with the item on a plane to its right and a progress track along the bottom.

| | |
|---|---|
| props | `headline` (required), `index`, `total`, `body` |
| words | 6–30 |
| base | 4.2s |

Give `index`/`total` explicitly when the list does not start at slide 2.

## stat — one number that matters

300px numeral on the field, a bar that grows to its measured length, then a block plane carrying the label and the method.

| | |
|---|---|
| props | `value` (required), `label` (required), `body`, `eyebrow`, `fill` (0–1) |
| words | 4–30 |
| base | 4.8s |

`value` keeps its unit through the count-up (`3.4x`, `41%`, `$1.2M`, `10,000`). `fill` is how full the bar reads — default 0.72; use a real proportion when you have one. `body` is where the method goes, and a number without a method is a weak slide.

## quote — someone else's words

Drawn quote mark in the top-left gutter, quote on a block plane pushed right and down, attribution on an accent chip straddling the plane's bottom edge.

| | |
|---|---|
| props | `quote` (required), `attribution`, `role` |
| words | 8–34 |
| base | 5.0s |

For a customer voice with a rating or a face, use `testimonial` instead.

## before-after — the transformation

The only horizontally split composition. 'Before' stays on the bare field in struck-through quiet ink; 'after' is a full-bleed block plane. An accent rule wipes across the seam.

| | |
|---|---|
| props | `before` (required, array), `after` (required, array), `beforeLabel`, `afterLabel`, `headline` |
| words | 10–40 |
| base | 5.2s |

Up to 4 items a side. Keep them parallel in structure — the pairing is the argument.

## step — one step of a sequence

Top band states position, the step numeral sits in an accent square overhanging the band's edge, instruction below on the open field, segmented track at the bottom.

| | |
|---|---|
| props | `headline` (required), `step`, `total`, `body` |
| words | 6–30 |
| base | 4.2s |

Imperative voice. `body` is the detail that stops the step being misread.

## cta — last slide, always

Accent plane across the bottom-right, the ask on the field above it, action chip straddling the Cut. The chip's ring pulses over exactly one sine period, so the loop seam is invisible.

| | |
|---|---|
| props | `headline` (required), `action` (required), `note`, `eyebrow` |
| words | 4–26 |
| base | 4.6s |

`action` is 2–4 words on the chip ("Link in bio", "Save this"). One ask only.

## comparison — two options, unequal

Two panels of deliberately unequal weight: the favoured side is taller, on the accent plane, and starts higher; the other is a hairline outline on the bare field.

| | |
|---|---|
| props | `left` (required, array), `right` (required, array), `leftTitle`, `rightTitle`, `headline` |
| words | 10–40 |
| base | 5.2s |

`right` is the favoured side. Up to 4 items each. A symmetric two-up would say the options are equivalent — this one doesn't.

## testimonial — a customer voice with a face

A 340px initials disc bleeds off the left edge and overlaps the block plane holding the quote, so the person sits in front of what they said. Rating is drawn as a bar-of-five, not emoji.

| | |
|---|---|
| props | `quote` (required), `attribution`, `role`, `initials`, `rating` (1–5) |
| words | 8–34 |
| base | 5.0s |

`initials` defaults to the initials of `attribution`.

## stat-grid — several numbers at once

A hero cell on the accent plane, twice the size of the rest, with the others outlined on the field at unequal widths.

| | |
|---|---|
| props | `stats` (required, array of `{value, label}`), `heroIndex`, `title`, `eyebrow` |
| words | 4–28 |
| base | 4.6s |

3 or 4 stats. `heroIndex` picks the one that carries the argument. Labels of 1–3 words.

## timeline — how something unfolded

The spine is offset to column 3.2, dates in a left gutter, events in a text column. The final event lands on the accent plane.

| | |
|---|---|
| props | `events` (required, array of `{when, what}`), `title`, `eyebrow` |
| words | 10–44 |
| base | 5.4s |

Up to 5 events. `when` should be short (`Day 1`, `Week 6`, `2019`).

## spotlight — an annotated definition

A bracketed block plate holds the subject; numbered callouts sit underneath on drawn leader rules, so it reads as a labelled diagram.

| | |
|---|---|
| props | `subject` (required), `callouts` (required, array), `note`, `eyebrow` |
| words | 8–36 |
| base | 5.0s |

Up to 3 callouts. Strongest when `note` says what the subject is *not*.

---

## Picking a mix

A carousel of seven `context` slides is a wall of text; seven `insight` slides is a lecture. Vary the register: something with a paragraph, something with a number, something with a voice, something structural. Two adjacent slides should never use the same role.
