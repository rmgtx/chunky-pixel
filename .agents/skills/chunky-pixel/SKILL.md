---
name: chunky-pixel
description: Invent original artwork, select, implement or review Chunky Pixel dashboard cards, reusable interactive charts, dot-grid illustrations, data-bound metrics and projected 3D scenes. Use for card choice, token mapping, chart motion and dashboard composition in this repository.
---
Resolve paths from the checkout root, three levels above this folder. Start with AGENTS.md and DESIGN.md.

For buttons, fields, type or interaction work, start with docs/foundations.md and examples/foundations/index.html. Use the shared control classes in dist/chunky.css.

For findings read docs/findings.md. Use cp-finding and cp-status in dist/chunky.css. Derive each claim from the evidence and pair the written status with the correct light or dark token pair.

For cumulative daily counts, run `node scripts/find.mjs --id booking-pace` and read docs/booking-pace.md. Adapt src/pace-starter.js using `mountBookingPace` and `readBookingPace`. Pass consecutive daily increments. Keep the exact counts and date control accessible. Chart IDs from charts.json use their own APIs.

Use the [dot alignment guide](../../../docs/dot-alignment.md) for every visualization. Place filled edges and traces on one grid. Reserve space around exact data points before adding connectors or motion.

For volume, growth or movement in rank, run `node scripts/find.mjs --id ranked-comparison`. Read docs/ranked-comparison.md and adapt src/foundations/rankings.js. Preserve stable IDs and keep missing counts distinct from zero.

1. Write the decision, unit, time range and denominator. Identify whether dots illustrate, count or measure.
2. For new artwork follow docs/create.md. Invent a new motif or spatial model. Run `npm run sketch -- new-subject` and work in .sketches/new-subject. A fictional study can stand on its own. Promote only after visual review.
3. For story reuse, run `node scripts/find.mjs --binding data` and `node scripts/find.mjs --id ID`. Check `needs`, `limit`, `action` and the first sample. If no data binding matches, implement and test one before showing a new value.
4. Reuse the module and CSS in dist via docs/api.md. For an existing app, copy only the required assets and keep the stylesheet scoped. Match the resolved frame before adding motion.
5. Verify a zero, missing input, and both a small and large reading. Check keyboard and reduced motion. For a timed loop compare one cycle to the displayed duration. Run the commands in AGENTS.md and report the story ID, input contract and checks performed.
