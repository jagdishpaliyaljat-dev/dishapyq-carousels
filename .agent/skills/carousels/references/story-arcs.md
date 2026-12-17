# Story arcs

A carousel is one argument told across slides, not N cards on a topic. Choose the arc from what the content is trying to do, then map each beat to a template role.

`hook` is always slide 1 and `cta` is always last — the gate enforces both. Everything between is the arc.

## Arcs

### Problem–Agitate–Solution (default)
`hook` → `context` → `insight` → proof (`stat` / `testimonial`) → application (`step` / `listicle-item` / `spotlight`) → `cta`

The fallback for thought-leadership. Works when the audience already feels the problem but has not named the mechanism.

### Framework / listicle
`hook` → `context` → N × `listicle-item` → `insight` → `cta`

For content that is genuinely a set of parallel items. If the items are sequential steps, use the tutorial arc — numbering something that has no order is the most common tell of a template applied without thought.

### Before–after transformation
`hook` → `context` → `before-after` → `stat` → `testimonial` → `cta`

Case studies. The `before-after` slide carries the claim; the `stat` and `testimonial` are what make it credible.

### Myth versus fact
`hook` → `context` → `comparison` → `insight` → `stat` → `cta`

Debunking. The hook states the myth; `comparison` puts the two readings side by side with unequal weight.

### Step-by-step tutorial
`hook` → `context` → N × `step` → `spotlight` → `cta`

How-to content. Steps in imperative voice; `spotlight` at the end for what the finished thing looks like.

### Data story
`hook` → `context` → `stat` → `stat-grid` → `insight` → `cta`

Research or benchmark content. One number gets the hero treatment; the rest go in the grid.

### Origin / arc-of-time
`hook` → `context` → `timeline` → `insight` → `testimonial` → `cta`

Company or product history, or "how this became obvious".

### Cold open — number first
`hook` → `stat` → `context` → `insight` → `step` → `cta`

Skips the setup. The number *is* the setup: it lands on slide 2 while attention is still high, and the explanation arrives once the reader wants it. Only works when the number is startling on its own and needs no unit explained. The gate warns about evidence on slide 2 — that warning is exactly what you are overruling here, so say so in `arcName`.

### Cold open — the contradiction
`hook` → `comparison` → `insight` → `stat` → `testimonial` → `cta`

For content whose whole value is that two things people believe cannot both be true. The `comparison` on slide 2 is the argument, not an illustration of it.

## Composing to a slide count

`body = target − 2` (the bookends). Distribute the body across the arc's middle beats, expanding the flexible one:

- 6 slides: hook + 4 + cta
- 7 slides: hook + 5 + cta
- 8 slides: hook + 6 + cta

Arcs blend. A PAS carousel can render its "application" beat as three `listicle-item` slides; a data story can borrow `testimonial` for its penultimate slide. What matters is that each slide advances the argument — if a slide could be deleted without weakening it, delete it and shorten the post.

**`context` is not mandatory.** It is the natural second beat, which is why it becomes a rut. Before reaching for it, ask whether the hook has already done its job; if it has, the cold-open arcs get to the substance a slide sooner.

## Ordering rules that hold across arcs

These are enforced by `validate-plan.mjs` as warnings, and as errors under `--strict`. Overriding one is a legitimate editorial decision — the point is that it is now a decision rather than an accident.

1. **The claim comes before the evidence.** A `stat` slide before the reader knows what is being measured is a number without a subject.
2. **A voice lands after a number, not before.** The `stat` earns credibility; the `testimonial` makes it human.
3. **Structural slides go late.** `spotlight`, `timeline` and `comparison` need the reader to already care.
4. **Never two of the same role adjacent** unless they are numbered members of one list (`listicle-item`, `step`), where the repetition is the point.

Two more are hard errors, because they break the format rather than the argument: only slide 1 may be a `hook`, and only the last may be a `cta`.

## Giving the set a shape

An arc decides what each slide says. These three levers decide how the set *reads* as a sequence — the gate warns when a carousel of six or more uses none of them.

| Lever | What it does | Dose |
|---|---|---|
| `invert: true` | Flips that slide to the negative of the palette | 1–2 per carousel, never adjacent |
| `density: "statement"` | Strips the slide to one line at poster scale | 1, usually the hook or the insight |
| `tempoScale` | Speeds up or slows down that slide's motion (0.8–1.25) | The hook snaps (1.1–1.2), the insight dwells (0.85–0.9) |

They are cumulative and they are not decoration: a set where every slide is equally dense, equally paced and on the same field reads as a stack of cards no matter how good the individual compositions are.
