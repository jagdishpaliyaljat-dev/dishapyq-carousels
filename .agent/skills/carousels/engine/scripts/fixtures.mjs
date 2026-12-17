/**
 * One representative slide per role, used by preview.mjs to review the design
 * system without running a full pipeline. Copy here is deliberately near the top
 * of each role's word budget — previews should show the worst realistic case.
 */

export const roleFixtures = [
  {
    role: 'hook',
    beat: 'Hook',
    copy: 'Ship where the customer actually works',
    props: {
      eyebrow: 'Field note 01',
      headline: 'Ship where the customer **actually** works',
      kicker: 'What a forward deployed engineer changes about your roadmap.',
    },
  },
  {
    role: 'context',
    beat: 'Problem',
    copy: 'Feedback loops fail when engineers never meet the workflow they are building for.',
    props: {
      eyebrow: 'The problem',
      headline: 'Feedback loops fail quietly',
      body: 'Teams ship in isolation. Customer reality arrives weeks later, filtered through three handoffs. By then the wrong thing is already built, tested and documented.',
    },
  },
  {
    role: 'insight',
    beat: 'Insight',
    copy: 'Proximity beats process',
    props: {
      eyebrow: 'Insight',
      headline: 'Proximity beats **process**',
      note: 'One engineer on site outperforms four sprints of relayed requirements.',
    },
  },
  {
    role: 'listicle-item',
    beat: 'Practice',
    copy: 'Sit in the workflow before you touch the backlog',
    props: {
      index: 2,
      total: 4,
      headline: 'Sit in the workflow before you touch the backlog',
      body: 'Watch a full shift end to end. Take notes on the workarounds, not the complaints.',
    },
  },
  {
    role: 'stat',
    beat: 'Proof',
    copy: '3x faster iteration when engineers see real workflows',
    props: {
      eyebrow: 'Measured',
      value: '3.4x',
      label: 'Faster iteration on customer-facing work',
      body: 'Median cycle time across eleven deployments, before and after embedding.',
      fill: 0.78,
    },
  },
  {
    role: 'quote',
    beat: 'Voice',
    copy: 'They stopped guessing what we needed and started watching us work.',
    props: {
      quote: 'They stopped guessing what we needed and started watching us work.',
      attribution: 'Priya Raman',
      role: 'Head of Ops, Northwind',
    },
  },
  {
    role: 'before-after',
    beat: 'Shift',
    copy: 'From relayed requirements to observed reality',
    props: {
      headline: 'What changes on the ground',
      beforeLabel: 'Relayed requirements',
      afterLabel: 'Observed reality',
      before: ['Tickets written by proxy', 'Demos over video call', 'Guessed edge cases'],
      after: ['Notes from the floor', 'Live workflow sessions', 'Edge cases seen firsthand'],
    },
  },
  {
    role: 'step',
    beat: 'Method',
    copy: 'Shadow the operator for a full shift',
    props: {
      step: 2,
      total: 5,
      headline: 'Shadow the operator for a full shift',
      body: 'No laptop for the first hour. Watch what they do when the tool gets in the way.',
    },
  },
  {
    role: 'cta',
    beat: 'CTA',
    copy: 'Read the full field guide',
    props: {
      eyebrow: 'Next',
      headline: 'Take the field guide to your next deployment',
      action: 'Link in bio',
      note: 'Twelve pages, no gating. Written from eleven embedded deployments.',
    },
  },
  {
    role: 'comparison',
    beat: 'Contrast',
    copy: 'Remote discovery versus embedded discovery',
    props: {
      headline: 'Two ways to learn the workflow',
      leftTitle: 'Remote discovery',
      rightTitle: 'Embedded discovery',
      left: ['Second-hand context', 'Weeks of latency', 'Politics in the summary'],
      right: ['Primary observation', 'Same-day answers', 'Unfiltered friction'],
    },
  },
  {
    role: 'testimonial',
    beat: 'Proof',
    copy: 'The roadmap changed in the first week.',
    props: {
      initials: 'DC',
      quote: 'The roadmap changed in the first week, and nobody argued about it.',
      attribution: 'Daniel Cho',
      role: 'VP Engineering',
      rating: 5,
    },
  },
  {
    role: 'stat-grid',
    beat: 'Metrics',
    copy: 'Eleven deployments, measured',
    props: {
      eyebrow: 'Eleven deployments',
      title: 'What embedding moved',
      stats: [
        { value: '3.4x', label: 'Faster iteration' },
        { value: '41%', label: 'Fewer reworks' },
        { value: '9 days', label: 'To first fix' },
      ],
      heroIndex: 0,
    },
  },
  {
    role: 'timeline',
    beat: 'Arc',
    copy: 'How a deployment unfolds',
    props: {
      eyebrow: 'Typical arc',
      title: 'How a deployment unfolds',
      events: [
        { when: 'Day 1', what: 'Shadow the floor, write nothing down but notes' },
        { when: 'Day 4', what: 'First throwaway prototype, built on site' },
        { when: 'Week 2', what: 'Roadmap rewritten with the operators present' },
        { when: 'Week 6', what: 'Handover to the core team, with the notes' },
      ],
    },
  },
  {
    role: 'spotlight',
    beat: 'Anatomy',
    copy: 'The forward deployed engineer',
    props: {
      eyebrow: 'Anatomy',
      subject: 'The forward deployed engineer',
      callouts: [
        'Ships from inside the customer workflow',
        'Owns the prototype and the throwaway',
        'Reports friction, not feature requests',
      ],
      note: 'Not support. Not sales engineering. An engineer whose desk moved.',
    },
  },
];

export const sampleThemes = [
  { name: 'Instrument', archetype: 'instrument', motion: { personality: 'snappy', tempo: 1 } },
  { name: 'Broadside', archetype: 'broadside', motion: { personality: 'measured', tempo: 1 } },
  { name: 'Riso', archetype: 'riso', motion: { personality: 'snappy', tempo: 1.1 } },
  { name: 'Terrace', archetype: 'terrace', motion: { personality: 'gentle', tempo: 0.95 } },
  { name: 'Blueprint', archetype: 'blueprint', motion: { personality: 'precise', tempo: 1 } },
  { name: 'Aperture', archetype: 'aperture', motion: { personality: 'gentle', tempo: 0.9 } },
  { name: 'Clinic', archetype: 'clinic', motion: { personality: 'measured', tempo: 0.95 } },
  { name: 'Track', archetype: 'track', motion: { personality: 'snappy', tempo: 1.15 } },
  { name: 'Atlas', archetype: 'atlas', motion: { personality: 'precise', tempo: 1 } },
  { name: 'Gallery', archetype: 'gallery', motion: { personality: 'gentle', tempo: 0.9 } },
];
