// Guidance from the lessons that a static render cannot prove. These are not counted among the 56 laws
// and the verifier never reports them; they are listed so agents and reviewers check them by hand.
export const GUIDANCE = [
  { id: 'gesture-direct-tracking', name: 'Track the pointer 1:1 during drags', category: 'Interaction', docsSlug: 'spring-gesture-physics',
    why: 'Sheets and drawers must follow the finger with zero lag and release with velocity-seeded, critically damped springs (ζ ≈ 1). Needs a live pointer trace, not a snapshot.' },
  { id: 'gesture-never-lock-input', name: 'Never lock input during an animation', category: 'Interaction', docsSlug: 'spring-gesture-physics',
    why: 'A user must be able to grab or reverse a moving sheet. The verifier only flags the @keyframes proxy (spring-interruptibility).' },
  { id: 'warm-tooltip-handoff', name: 'Warm tooltip handoffs', category: 'Interaction', docsSlug: 'interaction-frequency',
    why: 'After the first tooltip opens, neighbouring tooltips should open instantly. Requires hover sequencing.' },
  { id: 'optimistic-updates', name: 'Optimistic updates for frequent actions', category: 'Interaction', docsSlug: 'interaction-frequency',
    why: 'Toggle, like and reorder should update before the network round-trip. Behavioural, needs app state.' },
  { id: 'shared-element-morph', name: 'Shared-element morphs without glyph stretching', category: 'Interaction', docsSlug: 'fluid-continuity',
    why: 'Only the mid-flight frame shows a stretched label; the verifier checks static transforms and exit durations.' },
  { id: 'touch-selection-discipline', name: 'Touch-action and selection discipline', category: 'Interaction', docsSlug: 'mobile-native-physics',
    why: 'No gray tap flash (-webkit-tap-highlight-color), user-select: none on controls, touch-action: manipulation. Depends on platform behaviour.' },
  { id: 'adversarial-data', name: 'Stress-test with worst-case data', category: 'Layout', docsSlug: 'stress-testing',
    why: 'Re-run the verifier after injecting 255-character names, unbroken CJK strings and 9-digit numbers; the verifier measures only the data on the page.' },
  { id: 'monotone-splines', name: 'Monotone spline interpolation', category: 'Layout', docsSlug: 'data-viz',
    why: 'Catmull-Rom curves overshoot data; use Fritsch–Carlson monotone splines. Needs the source data series.' },
  { id: 'optical-icon-offset', name: 'Optical icon offsets', category: 'Interaction', docsSlug: 'alignment-axes',
    why: 'Play triangles and chevrons need a 1–2px optical nudge; ink distribution is not in the DOM box.' },
];
