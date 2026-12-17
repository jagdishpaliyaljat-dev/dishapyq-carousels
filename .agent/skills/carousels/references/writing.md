# Writing the copy

Copy is design material. The compositions can only be as good as the sentences going into them — a beautifully set cliché is still a cliché, and the fitter will happily typeset forty words at 48px when eight at 152px was the slide.

## The hook

"Write a hook" is the vaguest instruction in the pipeline, and it is where most generated carousels die. Pick a pattern deliberately.

### Contradiction
Two things the reader believes, which cannot both be true.

> ✗ Improving your code review process
> ✓ Code review is a **queue**, not a conversation

### Cost of inaction
A number attached to something the reader is already doing.

> ✗ Why review latency matters
> ✓ Four days of waiting is a design decision nobody made

### Named enemy
Name the thing to push against. Not a person — a habit, a default, a piece of received wisdom.

> ✗ Tips for better briefs
> ✓ The brief that lists everything decides nothing

### Unfinished sentence
State a rule and stop one clause early, so the swipe completes it.

> ✗ Sourdough starters need consistent feeding and warmth
> ✓ Your starter is not dead. It is **cold**

### Reversal
Take the standard advice and invert it, then spend the carousel earning the inversion.

> ✗ How to train for a marathon
> ✓ Most of a marathon block should feel too easy

**Test:** if the hook would work equally well on a different topic, it is a headline about a category, not a hook about this.

## Rules that apply to every slide

1. **Specific beats clever.** "Reviews under 200 lines get real comments" survives; "quality is a mindset" does not.
2. **One idea per slide.** If a slide needs "and", it is two slides or one of them is filler.
3. **One `**emphasis**` per slide, at most.** The templates render it as a tint, a marker or an underline depending on the archetype and the plane. Two emphases in one line is no emphasis.
4. **Write to the budget, not past it.** Every role has a word range in `templates.md`. The fitter will not clip you — it will shrink the type, and the composition loosens instead of breaking, which is harder to notice.
5. **Numerals carry their unit.** `3.4x`, `41%`, `9 days`. The count-up animation preserves any prefix, suffix and decimal precision, so write the final value exactly as it should read.
6. **Active voice, present tense.** "Latency compounds" not "latency can be compounded".
7. **Never restate the previous slide.** A carousel where slide 4 summarises slide 3 has five slides of content in six slides of space.

## Voice on quotes and testimonials

Attributed copy must sound like a person, not like the deck. If every quote reads in the same register as the body copy, the reader clocks it as invented — which it is, in the examples, and which is why every example brief carries a note saying so.

Real quotes need permission. Invented ones need to be labelled.

## The caption

Instagram carousels have **one** caption for the whole post. It is not a summary of the slides — the reader has just swiped them.

Structure that works:

1. **One line that earns the swipe-back**: the sharpest claim in the carousel, restated in the caption's own voice.
2. **Two to four sentences of what the slides could not hold**: the caveat, the method, the source, the thing you cut for space.
3. **One question or one ask.** The same ask as the CTA slide, phrased for the comments.
4. **A hashtag block, last**, separated by a blank line. Five to fifteen. Mix broad and specific; a wall of thirty tags reads as reach-buying.

Write it into `runs/<runId>/caption.txt`. Keep the hashtags on their own trailing lines so they can be edited out in one selection.
